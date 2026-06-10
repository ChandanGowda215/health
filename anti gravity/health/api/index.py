import http.server
import socketserver
import json
import os
import sqlite3
import urllib.parse
import hashlib
import secrets
from datetime import datetime

PORT = 8000
DB_FILE = "mediguide.db"

def hash_password(password, salt=None):
    if salt is None:
        salt = secrets.token_hex(16)
    pw_hash = hashlib.pbkdf2_hmac(
        'sha256',
        password.encode('utf-8'),
        salt.encode('utf-8'),
        100000
    ).hex()
    return pw_hash, salt

class MediGuideHandler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        # Serve static assets from 'public/' directory instead of root
        if not path.startswith('/api/'):
            root = os.path.join(os.getcwd(), 'public')
            # Handle root redirecting to index.html
            if path == '/':
                path = '/index.html'
            # Convert path using SimpleHTTPRequestHandler rules
            normalized_path = http.server.SimpleHTTPRequestHandler.translate_path(self, path)
            rel_path = os.path.relpath(normalized_path, os.getcwd())
            return os.path.join(root, rel_path)
        return http.server.SimpleHTTPRequestHandler.translate_path(self, path)

    def do_OPTIONS(self):
        # Handle CORS preflight requests
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        if self.path.startswith('/api/'):
            self.handle_api_get()
        else:
            # Let default handler serve static files
            super().do_GET()

    def do_POST(self):
        if self.path.startswith('/api/'):
            self.handle_api_post()
        else:
            self.send_error(404, "Not Found")

    def send_json(self, data, status=200):
        try:
            response_bytes = json.dumps(data).encode('utf-8')
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(response_bytes)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(response_bytes)
        except Exception as e:
            self.send_error(500, f"Internal Server Error: {str(e)}")

    def handle_api_get(self):
        parsed_url = urllib.parse.urlparse(self.path)
        query_params = urllib.parse.parse_qs(parsed_url.query)
        path = parsed_url.path

        if path == '/api/hospitals':
            self.get_hospitals()
        elif path == '/api/pharmacies':
            self.get_pharmacies()
        elif path == '/api/profile':
            self.get_profile()
        elif path == '/api/medicines/search':
            query = query_params.get('query', [''])[0]
            self.search_medicines(query)
        else:
            self.send_json({"error": "Endpoint not found"}, 404)

    def handle_api_post(self):
        parsed_url = urllib.parse.urlparse(self.path)
        path = parsed_url.path

        # Read POST body
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length)
        
        try:
            body = json.loads(post_data.decode('utf-8'))
        except Exception:
            self.send_json({"error": "Invalid JSON body"}, 400)
            return

        if path == '/api/diagnose':
            self.diagnose_symptoms(body)
        elif path == '/api/profile':
            self.update_profile(body)
        elif path == '/api/login':
            self.login_user(body)
        elif path == '/api/signup':
            self.signup_user(body)
        else:
            self.send_json({"error": "Endpoint not found"}, 404)

    # --- API Endpoint Implementations ---

    def get_db_connection(self):
        conn = sqlite3.connect(DB_FILE)
        conn.row_factory = sqlite3.Row
        return conn

    def get_hospitals(self):
        try:
            conn = self.get_db_connection()
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM hospitals ORDER BY distance ASC")
            rows = cursor.fetchall()
            hospitals = [dict(row) for row in rows]
            conn.close()
            self.send_json(hospitals)
        except Exception as e:
            self.send_json({"error": str(e)}, 500)

    def get_pharmacies(self):
        try:
            conn = self.get_db_connection()
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM pharmacies ORDER BY rating DESC")
            rows = cursor.fetchall()
            pharmacies = [dict(row) for row in rows]
            conn.close()
            self.send_json(pharmacies)
        except Exception as e:
            self.send_json({"error": str(e)}, 500)

    def get_profile(self):
        try:
            conn = self.get_db_connection()
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM profile WHERE id = 1")
            row = cursor.fetchone()
            profile = dict(row) if row else {}
            
            # Parse past consultations JSON if it exists
            if profile and profile.get('past_consultations'):
                try:
                    profile['past_consultations'] = json.loads(profile['past_consultations'])
                except Exception:
                    profile['past_consultations'] = []
            else:
                profile['past_consultations'] = []
                
            conn.close()
            self.send_json(profile)
        except Exception as e:
            self.send_json({"error": str(e)}, 500)

    def update_profile(self, body):
        try:
            name = body.get('name', 'User')
            age = body.get('age', 30)
            blood_group = body.get('blood_group', '')
            allergies = body.get('allergies', '')
            medical_history = body.get('medical_history', '')
            past_consultations = body.get('past_consultations', [])

            conn = self.get_db_connection()
            cursor = conn.cursor()
            
            # Check if profile exists, if not insert, else update
            cursor.execute("SELECT id FROM profile WHERE id = 1")
            exists = cursor.fetchone()
            
            pc_json = json.dumps(past_consultations)
            
            if exists:
                cursor.execute("""
                    UPDATE profile 
                    SET name=?, age=?, blood_group=?, allergies=?, medical_history=?, past_consultations=? 
                    WHERE id = 1
                """, (name, age, blood_group, allergies, medical_history, pc_json))
            else:
                cursor.execute("""
                    INSERT INTO profile (id, name, age, blood_group, allergies, medical_history, past_consultations)
                    VALUES (1, ?, ?, ?, ?, ?, ?)
                """, (name, age, blood_group, allergies, medical_history, pc_json))
                
            conn.commit()
            conn.close()
            self.send_json({"status": "success", "message": "Profile updated successfully"})
        except Exception as e:
            self.send_json({"error": str(e)}, 500)

    def login_user(self, body):
        email = body.get('email', '').strip().lower()
        password = body.get('password', '')

        if not email or not password:
            self.send_json({"status": "error", "message": "Email and password are required"}, 400)
            return

        try:
            conn = self.get_db_connection()
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
            user = cursor.fetchone()
            conn.close()

            if user:
                user_dict = dict(user)
                salt = user_dict['salt']
                stored_hash = user_dict['password_hash']
                
                # Verify Password hash
                computed_hash, _ = hash_password(password, salt)
                if computed_hash == stored_hash:
                    # Generate a secure session token
                    session_token = secrets.token_hex(24)
                    
                    # Return session payload
                    self.send_json({
                        "status": "success",
                        "message": "Welcome to MediGuide! Redirecting...",
                        "token": session_token,
                        "user": {
                            "name": user_dict['name'],
                            "email": user_dict['email'],
                            "mobile": user_dict['mobile'],
                            "gender": user_dict['gender'],
                            "city": user_dict['city']
                        }
                    })
                    return

            self.send_json({"status": "error", "message": "Invalid credentials. Please try again."}, 401)
        except Exception as e:
            self.send_json({"status": "error", "message": str(e)}, 500)

    def signup_user(self, body):
        name = body.get('name', '').strip()
        email = body.get('email', '').strip().lower()
        password = body.get('password', '')
        mobile = body.get('mobile', '').strip()
        dob = body.get('dob', '').strip()
        gender = body.get('gender', 'Other').strip()
        city = body.get('city', 'Bangalore').strip()

        if not name or not email or not password or not mobile or not dob:
            self.send_json({"status": "error", "message": "All fields are required"}, 400)
            return

        try:
            conn = self.get_db_connection()
            cursor = conn.cursor()
            
            # Check if email exists
            cursor.execute("SELECT id FROM users WHERE email = ?", (email,))
            exists = cursor.fetchone()
            if exists:
                conn.close()
                self.send_json({"status": "error", "message": "Email is already registered. Please login."}, 400)
                return

            # Salt & Hash password
            salt = secrets.token_hex(16)
            pw_hash, _ = hash_password(password, salt)

            # Insert new user row
            cursor.execute("""
                INSERT INTO users (name, email, password_hash, salt, mobile, dob, gender, city)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (name, email, pw_hash, salt, mobile, dob, gender, city))

            # Calculate Age from DOB
            age = 30
            try:
                birth_year = datetime.strptime(dob, "%Y-%m-%d").year
                age = datetime.now().year - birth_year
            except Exception:
                pass

            # Sync with active local profile so the dashboard updates
            cursor.execute("SELECT id FROM profile WHERE id = 1")
            prof_exists = cursor.fetchone()
            if prof_exists:
                cursor.execute("""
                    UPDATE profile 
                    SET name=?, age=?, blood_group='--', allergies='None', medical_history='None seeded'
                    WHERE id = 1
                """, (name, age))
            else:
                cursor.execute("""
                    INSERT INTO profile (id, name, age, blood_group, allergies, medical_history, past_consultations)
                    VALUES (1, ?, ?, '--', 'None', 'None seeded', '[]')
                """, (name, age))

            conn.commit()
            conn.close()
            self.send_json({
                "status": "success", 
                "message": "Account created successfully! Please log in."
            })
        except Exception as e:
            self.send_json({"status": "error", "message": str(e)}, 500)

    def search_medicines(self, query):
        try:
            conn = self.get_db_connection()
            cursor = conn.cursor()
            if query:
                cursor.execute("""
                    SELECT m.*, d.name as disease_name 
                    FROM medicines m
                    LEFT JOIN diseases d ON m.disease_id = d.id
                    WHERE m.generic_name LIKE ? OR m.branded_name LIKE ?
                """, (f"%{query}%", f"%{query}%"))
            else:
                cursor.execute("""
                    SELECT m.*, d.name as disease_name 
                    FROM medicines m
                    LEFT JOIN diseases d ON m.disease_id = d.id
                """)
            rows = cursor.fetchall()
            medicines = [dict(row) for row in rows]
            conn.close()
            self.send_json(medicines)
        except Exception as e:
            self.send_json({"error": str(e)}, 500)

    def diagnose_symptoms(self, body):
        user_symptoms_str = body.get('symptoms', '').lower().strip()
        top_n = int(body.get('top_n', 5))  # how many results to return (default 5)
        if not user_symptoms_str:
            self.send_json({"error": "Symptoms list cannot be empty"}, 400)
            return

        import re

        # --- Synonym/alias expansion dictionary ---
        SYNONYMS = {
            'high temperature': 'fever', 'temperature': 'fever', 'pyrexia': 'fever',
            'shivering': 'chills', 'rigors': 'chills', 'cold': 'chills',
            'ache': 'pain', 'aching': 'pain', 'sore': 'pain',
            'breathless': 'breathing difficulty', 'short of breath': 'breathing difficulty',
            'sob': 'breathing difficulty', 'dyspnea': 'breathing difficulty',
            'running nose': 'runny nose', 'blocked nose': 'nasal congestion',
            'stuffy nose': 'nasal congestion', 'sneezing': 'runny nose',
            'throw up': 'vomiting', 'puking': 'vomiting', 'sick': 'nausea',
            'loose motions': 'diarrhea', 'loose stools': 'diarrhea',
            'stomach ache': 'stomach pain', 'tummy ache': 'stomach pain', 'cramps': 'stomach pain',
            'acidity': 'heartburn', 'acid reflux': 'heartburn', 'indigestion': 'heartburn',
            'yellow skin': 'jaundice', 'yellow eyes': 'jaundice', 'yellowish': 'jaundice',
            'platelets': 'platelet drop', 'platelet dropping': 'platelet drop',
            'tired': 'fatigue', 'weakness': 'fatigue', 'lethargy': 'fatigue',
            'appetite loss': 'loss of appetite', 'not eating': 'loss of appetite',
            'urination': 'frequent urination', 'urinating': 'frequent urination',
            'thirsty': 'thirst', 'dehydration': 'thirst',
            'wounds': 'slow healing', 'wounds not healing': 'slow healing',
            'blurry vision': 'blurred vision', 'double vision': 'blurred vision',
            'racing heart': 'palpitations', 'fast heartbeat': 'palpitations',
            'swollen': 'swelling', 'edema': 'swelling',
            'fits': 'seizures', 'convulsions': 'seizures',
            'forgetful': 'memory loss', 'forgetfulness': 'memory loss',
            'confused': 'confusion', 'disoriented': 'confusion',
            'hives': 'itching', 'urticaria': 'itching', 'pruritus': 'itching',
            'skin rash': 'rash', 'eruptions': 'rash',
            'dry cough': 'cough', 'wet cough': 'cough', 'phlegm': 'cough',
            'wheezy': 'wheezing', 'whistling breath': 'wheezing',
            'throat pain': 'sore throat', 'swallowing difficulty': 'sore throat',
        }

        # Expand user input with synonyms
        expanded = user_symptoms_str
        for alias, canonical in SYNONYMS.items():
            if alias in expanded:
                expanded = expanded + ' ' + canonical

        user_tokens = set(re.findall(r'\b\w+\b', expanded))

        try:
            conn = self.get_db_connection()
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM diseases")
            diseases = cursor.fetchall()
            
            results = []
            for d in diseases:
                d_dict = dict(d)
                d_id = d_dict['id']
                d_name = d_dict['name'].lower()
                d_name_kn = d_dict.get('name_kn', '').lower()
                d_symptoms_keywords = [s.strip().lower() for s in d_dict['symptoms'].split(',')]

                # Direct disease name match → 100%
                name_match = (d_name in expanded) or (d_name_kn and d_name_kn in expanded)

                match_count = 0
                matched_keywords = []
                for keyword in d_symptoms_keywords:
                    kw_clean = keyword.strip()
                    # Full phrase match
                    if kw_clean in expanded:
                        match_count += 1
                        matched_keywords.append(kw_clean)
                    else:
                        # Token-level match (all tokens of keyword present in user input)
                        kw_tokens = re.findall(r'\b\w+\b', kw_clean)
                        if kw_tokens and all(kt in user_tokens for kt in kw_tokens):
                            match_count += 1
                            matched_keywords.append(kw_clean)
                        else:
                            # Partial / stem match — at least one important token matches
                            if len(kw_tokens) == 1 and kw_tokens[0] in user_tokens:
                                match_count += 0.5  # partial credit
                                matched_keywords.append(kw_clean)

                if match_count > 0 or name_match:
                    total_kw = len(d_symptoms_keywords)
                    if name_match:
                        pct = 98
                    else:
                        raw = (match_count / total_kw) * 100
                        # Bonus: more matched symptoms → confidence boost
                        bonus = min(match_count * 2, 15)  # max +15%
                        pct = int(raw + bonus)
                        pct = min(pct, 95)
                        pct = max(pct, 20)

                    cursor.execute("SELECT * FROM medicines WHERE disease_id = ?", (d_id,))
                    med_rows = cursor.fetchall()
                    medicines = [dict(med) for med in med_rows]

                    results.append({
                        "disease": d_dict,
                        "match_percentage": pct,
                        "matched_keywords": [k for k in matched_keywords if isinstance(k, str)],
                        "medicines": medicines
                    })

            # Sort by confidence descending, return top N
            results.sort(key=lambda x: x['match_percentage'], reverse=True)
            top_results = results[:top_n]
            conn.close()
            self.send_json(top_results)
        except Exception as e:
            self.send_json({"error": str(e)}, 500)

def run():
    print(f"Starting MediGuide server on port {PORT}...")
    handler = MediGuideHandler
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), handler) as httpd:
        print(f"MediGuide App available at http://localhost:{PORT}")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server.")

if __name__ == "__main__":
    run()
