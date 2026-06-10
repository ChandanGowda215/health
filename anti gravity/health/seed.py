import sqlite3
import os
import hashlib
import secrets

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

def init_db():
    db_path = "mediguide.db"
    
    # Remove existing db if any to clean state
    if os.path.exists(db_path):
        os.remove(db_path)
        
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Create Tables
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS diseases (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        name_kn TEXT NOT NULL,
        description TEXT NOT NULL,
        description_kn TEXT NOT NULL,
        symptoms TEXT NOT NULL, -- comma separated keywords
        precautions TEXT NOT NULL, -- comma separated
        precautions_kn TEXT NOT NULL
    )
    """)
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS medicines (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        disease_id INTEGER,
        generic_name TEXT NOT NULL,
        generic_name_kn TEXT NOT NULL,
        branded_name TEXT NOT NULL,
        branded_name_kn TEXT NOT NULL,
        dosage TEXT NOT NULL,
        dosage_kn TEXT NOT NULL,
        usage_guidelines TEXT NOT NULL,
        usage_guidelines_kn TEXT NOT NULL,
        warnings TEXT NOT NULL,
        warnings_kn TEXT NOT NULL,
        price_1mg REAL NOT NULL,
        price_pharmeasy REAL NOT NULL,
        price_netmeds REAL NOT NULL,
        price_apollo REAL NOT NULL,
        price_medplus REAL NOT NULL,
        price_offline REAL NOT NULL,
        generic_price_1mg REAL NOT NULL,
        generic_price_pharmeasy REAL NOT NULL,
        generic_price_netmeds REAL NOT NULL,
        generic_price_apollo REAL NOT NULL,
        generic_price_medplus REAL NOT NULL,
        generic_price_offline REAL NOT NULL,
        FOREIGN KEY (disease_id) REFERENCES diseases (id)
    )
    """)
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS hospitals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        name_kn TEXT NOT NULL,
        area TEXT NOT NULL,
        area_kn TEXT NOT NULL,
        rating REAL NOT NULL,
        phone TEXT NOT NULL,
        distance REAL NOT NULL,
        is_24_7 INTEGER NOT NULL, -- 1 = Yes, 0 = No
        specialities TEXT NOT NULL,
        specialities_kn TEXT NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL
    )
    """)
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS pharmacies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        name_kn TEXT NOT NULL,
        area TEXT NOT NULL,
        area_kn TEXT NOT NULL,
        rating REAL NOT NULL,
        hours TEXT NOT NULL,
        hours_kn TEXT NOT NULL,
        discount INTEGER NOT NULL, -- percentage
        is_24_7 INTEGER NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL
    )
    """)
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS profile (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        age INTEGER,
        blood_group TEXT,
        allergies TEXT,
        medical_history TEXT,
        past_consultations TEXT -- JSON string
    )
    """)
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        salt TEXT NOT NULL,
        mobile TEXT,
        dob TEXT,
        gender TEXT,
        city TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    # 1. Seed Diseases (50+ conditions)
    diseases_data = [
        (
            "Dengue", "ಡೆಂಗ್ಯೂ ಜ್ವರ",
            "A mosquito-borne viral disease causing high fever, rash, and severe joint pain. Prevalent during monsoon in Bangalore.",
            "ಸೊಳ್ಳೆಗಳಿಂದ ಹರಡುವ ವೈರಲ್ ಕಾಯಿಲೆ. ಇದು ತೀವ್ರ ಜ್ವರ, ಚರ್ಮದ ದದ್ದುಗಳು ಮತ್ತು ಕೀಲು ನೋವನ್ನು ಉಂಟುಮಾಡುತ್ತದೆ. ಬೆಂಗಳೂರಿನಲ್ಲಿ ಮಳೆಗಾಲದಲ್ಲಿ ಇದು ಹೆಚ್ಚು ಕಂಡುಬರುತ್ತದೆ.",
            "fever, rash, joint pain, eye pain, headache, nausea, bleeding gums, platelets drop",
            "Drink plenty of fluids, Monitor platelets count daily, Avoid aspirin or ibuprofen, Use mosquito nets",
            "ಹೆಚ್ಚು ದ್ರವ ಪದಾರ್ಥಗಳನ್ನು ಕುಡಿಯಿರಿ, ಪ್ರತಿದಿನ ಪ್ಲೇಟ್‌ಲೆಟ್‌ಗಳ ಸಂಖ್ಯೆಯನ್ನು ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ, ಆಸ್ಪಿರಿನ್ ಅಥವಾ ಐಬುಪ್ರೊಫೆನ್ ತಡೆಯಿರಿ, ಸೊಳ್ಳೆ ಪರದೆಗಳನ್ನು ಬಳಸಿ"
        ),
        (
            "Malaria", "ಮಲೇರಿಯಾ",
            "A life-threatening disease caused by plasmodium parasites transmitted through infected Anopheles mosquitoes.",
            "ಸೋಂಕಿತ ಅನಾಫಿಲಿಸ್ ಸೊಳ್ಳೆಗಳ ಕಡಿತದಿಂದ ಹರಡುವ ಪ್ಲಾಸ್ಮೋಡಿಯಂ ಪರಾವಲಂಬಿಗಳಿಂದ ಉಂಟಾಗುವ ಜೀವಕ್ಕೆ ಅಪಾಯಕಾರಿಯಾದ ಕಾಯಿಲೆ.",
            "fever, chills, shivering, sweating, headache, body ache, fatigue",
            "Take prescribed antimalarial drugs, Prevent standing water around house, Sleep under treated mosquito nets",
            "ವೈದ್ಯರು ಸೂಚಿಸಿದ ಮಲೇರಿಯಾ ವಿರೋಧಿ ಔಷಧಿಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ, ಮನೆಯ ಸುತ್ತ ನೀರು ನಿಲ್ಲದಂತೆ ತಡೆಯಿರಿ, ಕೀಟನಾಶಕಯುಕ್ತ ಸೊಳ್ಳೆ ಪರದೆ ಬಳಸಿ"
        ),
        (
            "Typhoid", "ಟೈಫಾಯ್ಡ್ ಜ್ವರ",
            "A bacterial infection caused by Salmonella Typhi, usually spread through contaminated food and water.",
            "ಸಾಲ್ಮೊನೆಲ್ಲಾ ಟೈಫಿ ಎಂಬ ಬ್ಯಾಕ್ಟೀರಿಯಾದಿಂದ ಹರಡುವ ಸೋಂಕು, ಸಾಮಾನ್ಯವಾಗಿ ಕಲುಷಿತ ಆಹಾರ ಮತ್ತು ನೀರಿನ ಮೂಲಕ ಹರಡುತ್ತದೆ.",
            "fever, stomach pain, diarrhea, constipation, headache, weak appetite, dry cough",
            "Drink boiled water, Eat warm home-cooked meals, Wash hands thoroughly, Take full course of antibiotics",
            "ಕಾಯಿಸಿ ಆರಿಸಿದ ನೀರನ್ನು ಕುಡಿಯಿರಿ, ಬಿಸಿ ಬಿಸಿಯಾದ ಮನೆಯ ಆಹಾರ ಸೇವಿಸಿ, ಕೈಗಳನ್ನು ಚೆನ್ನಾಗಿ ತೊಳೆಯಿರಿ, ಆಂಟಿಬಯೋಟಿಕ್ಸ್ ಪೂರ್ಣ ಪ್ರಮಾಣದಲ್ಲಿ ತೆಗೆದುಕೊಳ್ಳಿ"
        ),
        (
            "Covid-19", "ಕೋವಿಡ್-19",
            "A highly contagious viral respiratory illness caused by the SARS-CoV-2 coronavirus.",
            "SARS-CoV-2 ಕೊರೊನಾವೈರಸ್‌ನಿಂದ ಉಂಟಾಗುವ ಹೆಚ್ಚು ಸಾಂಕ್ರಾಮಿಕ ಉಸಿರಾಟದ ವೈರಲ್ ಕಾಯಿಲೆ.",
            "fever, dry cough, loss of smell, loss of taste, sore throat, breathing difficulty, fatigue, body ache",
            "Self-isolate immediately, Monitor oxygen saturation (SpO2), Wear masks, Drink warm fluids, Seek medical help if breathing is hard",
            "ತಕ್ಷಣ ಪ್ರತ್ಯೇಕವಾಗಿರಿ (ಐಸೋಲೇಟ್), ಆಮ್ಲಜನಕದ ಮಟ್ಟವನ್ನು (SpO2) ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ, ಮಾಸ್ಕ್ ಧರಿಸಿ, ಬಿಸಿ ನೀರು ಕುಡಿಯಿರಿ, ಉಸಿರಾಟ ಕಷ್ಟವಾದರೆ ತಕ್ಷಣ ವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡಿ"
        ),
        (
            "GERD / Acid Reflux", "ಆಮ್ಲದ ಹಿಮ್ಮುಖ ಹರಿವು (ಗ್ಯಾಸ್ಟ್ರಿಕ್)",
            "A chronic digestive disease where stomach acid flows back into the food pipe, causing irritation.",
            "ಹೊಟ್ಟೆಯ ಆಮ್ಲವು ಅನ್ನನಾಳಕ್ಕೆ ಹಿಮ್ಮುಖವಾಗಿ ಹರಿದು ಉರಿಯೂತವನ್ನು ಉಂಟುಮಾಡುವ ದೀರ್ಘಕಾಲದ ಜೀರ್ಣಕ್ರಿಯೆಯ ಸಮಸ್ಯೆ.",
            "heartburn, chest pain, acid burps, throat irritation, bloating, difficulty swallowing",
            "Avoid spicy and oily food, Do not lie down immediately after eating, Eat smaller meals, Avoid caffeine and smoking",
            "ಖಾರ ಮತ್ತು ಎಣ್ಣೆಯುಕ್ತ ಆಹಾರವನ್ನು ತಪ್ಪಿಸಿ, ಊಟದ ನಂತರ ತಕ್ಷಣ ಮಲಗಬೇಡಿ, ಸ್ವಲ್ಪ ಪ್ರಮಾಣದಲ್ಲಿ ಆಗಾಗ ಊಟ ಮಾಡಿ, ಕೆಫೀನ್ ಮತ್ತು ಧೂಮಪಾನವನ್ನು ತಡೆಯಿರಿ"
        ),
        (
            "Migraine", "ಮೈಗ್ರೇನ್ ತಲೆನೋವು",
            "A neurological condition causing severe, throbbing headache, usually on one side of the head, with high sensitivity to light.",
            "ತೀವ್ರವಾದ, ಬಡಿತದಂತಹ ತಲೆನೋವನ್ನು ಉಂಟುಮಾಡುವ ನರಸಂಬಂಧಿ ಸ್ಥಿತಿ. ಸಾಮಾನ್ಯವಾಗಿ ತಲೆಯ ಒಂದು ಬದಿಯಲ್ಲಿರುತ್ತದೆ ಮತ್ತು ಬೆಳಕು-ಶಬ್ದಕ್ಕೆ ಅಸಹಿಷ್ಣುತೆ ಉಂಟುಮಾಡುತ್ತದೆ.",
            "headache, one-sided headache, throbbing pain, nausea, vomiting, light sensitivity, sound sensitivity",
            "Rest in a dark and quiet room, Avoid known triggers like stress or chocolate, Keep hydrated, Apply cold compress to forehead",
            "ಕತ್ತಲೆ ಮತ್ತು ಶಾಂತವಾದ ಕೋಣೆಯಲ್ಲಿ ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ, ಒತ್ತಡದಂತಹ ಪ್ರಚೋದಕಗಳನ್ನು ತಪ್ಪಿಸಿ, ದೇಹದಲ್ಲಿ ನೀರಿನಂಶ ಕಾಪಾಡಿಕೊಳ್ಳಿ, ಹಣೆಯ ಮೇಲೆ ತಣ್ಣನೆಯ ಬಟ್ಟೆ ಇಡಿ"
        ),
        (
            "Hypertension", "ಅಧಿಕ ರಕ್ತದೊತ್ತಡ (ಬಿಪಿ)",
            "A common condition in which the force of the blood against artery walls is consistently too high.",
            "ರಕ್ತನಾಳಗಳ ಗೋಡೆಗಳ ಮೇಲೆ ರಕ್ತದ ಒತ್ತಡವು ನಿರಂತರವಾಗಿ ಹೆಚ್ಚಾಗಿರುವ ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಸಮಸ್ಯೆ.",
            "headache, dizziness, blurred vision, chest discomfort, shortness of breath, nosebleeds",
            "Reduce salt intake in diet, Exercise regularly, Manage stress levels, Take prescribed BP medications daily without fail",
            "ಆಹಾರದಲ್ಲಿ ಉಪ್ಪಿನ ಪ್ರಮಾಣವನ್ನು ಕಡಿಮೆ ಮಾಡಿ, ನಿಯಮಿತವಾಗಿ ವ್ಯಾಯಾಮ ಮಾಡಿ, ಒತ್ತಡವನ್ನು ನಿರ್ವಹಿಸಿ, ಸೂಚಿಸಿದ ರಕ್ತದೊತ್ತಡದ ಔಷಧಿಗಳನ್ನು ದಿನ ತಪ್ಪದೆ ತೆಗೆದುಕೊಳ್ಳಿ"
        ),
        (
            "Type 2 Diabetes", "ಮಧುಮೇಹ (ಸಕ್ಕರೆ ಕಾಯಿಲೆ)",
            "A chronic metabolic condition characterized by high blood sugar, insulin resistance, and relative lack of insulin.",
            "ಹೆಚ್ಚಿನ ರಕ್ತದ ಸಕ್ಕರೆ ಮಟ್ಟ, ಇನ್ಸುಲಿನ್ ಪ್ರತಿರೋಧ ಮತ್ತು ಇನ್ಸುಲಿನ್ ಕೊರತೆಯಿಂದ ನಿರೂಪಿಸಲ್ಪಟ್ಟ ದೀರ್ಘಕಾಲದ ಚಯಾಪಚಯ ಸ್ಥಿತಿ.",
            "frequent urination, extreme thirst, increased hunger, blurry vision, slow wound healing, weight loss, fatigue",
            "Restrict sugar and refined carbs, Exercise daily, Monitor blood glucose levels, Take prescribed oral hypoglycemics or insulin",
            "ಸಕ್ಕರೆ ಮತ್ತು ಸಂಸ್ಕರಿಸಿದ ಕಾರ್ಬೋಹೈಡ್ರೇಟ್‌ಗಳನ್ನು ನಿರ್ಬಂಧಿಸಿ, ಪ್ರತಿದಿನ ವ್ಯಾಯಾಮ ಮಾಡಿ, ರಕ್ತದ ಸಕ್ಕರೆಯನ್ನು ಪರೀಕ್ಷಿಸಿ, ವೈದ್ಯರು ಸೂಚಿಸಿದ ಔಷಧಿಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ"
        ),
        (
            "Bronchitis", "ಬ್ರಾಂಕೈಟಿಸ್ (ಶ್ವಾಸನಾಳದ ಉರಿಯೂತ)",
            "Inflammation of the lining of bronchial tubes, which carry air to and from lungs, often caused by pollution or infection.",
            "ಶ್ವಾಸಕೋಶಕ್ಕೆ ಗಾಳಿಯನ್ನು ಒಯ್ಯುವ ಶ್ವಾಸನಾಳಗಳ ಒಳಪದರದ ಉರಿಯೂತ, ಇದು ಮಾಲಿನ್ಯ ಅಥವಾ ಸೋಂಕಿನಿಂದ ಉಂಟಾಗಬಹುದು (ಬೆಂಗಳೂರಿನ ಧೂಳಿನಿಂದ ಹೆಚ್ಚಾಗಿ ಉಲ್ಬಣಗೊಳ್ಳುತ್ತದೆ).",
            "cough, mucus, chest congestion, wheezing, shortness of breath, mild fever, fatigue",
            "Avoid exposure to dust and air pollution, Use a humidifier, Drink warm water, Steam inhalation twice a day",
            "ಧೂಳು ಮತ್ತು ವಾಯು ಮಾಲಿನ್ಯಕ್ಕೆ ಒಡ್ಡಿಕೊಳ್ಳುವುದನ್ನು ತಪ್ಪಿಸಿ, ಹ್ಯೂಮಿಡಿಫೈಯರ್ ಬಳಸಿ, ಬಿಸಿ ನೀರನ್ನು ಕುಡಿಯಿರಿ, ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ ಹಬೆ ತೆಗೆದುಕೊಳ್ಳಿ"
        ),
        (
            "Common Cold", "ಸಾಮಾನ್ಯ ಶೀತ",
            "A viral infection of your nose and throat (upper respiratory tract) that is usually harmless.",
            "ಮೂಗು & ಗಂಟಲಿನ (ಮೇಲಿನ ಉಸಿರಾಟದ ಮಾರ್ಗ) ವೈರಲ್ ಸೋಂಕು, ಇದು ಸಾಮಾನ್ಯವಾಗಿ ಹಾನಿಕಾರಕವಲ್ಲ.",
            "running nose, sneezing, sore throat, congested nose, mild cough, body ache, low fever",
            "Get plenty of rest, Drink warm broths and water, Use saline nasal drops, Steam inhalation",
            "ಸಾಕಷ್ಟು ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ, ಬಿಸಿ ಕಷಾಯ ಮತ್ತು ಬಿಸಿ ನೀರನ್ನು ಕುಡಿಯಿರಿ, ಸಲೈನ್ ಮೂಗಿನ ಹನಿಗಳನ್ನು ಬಳಸಿ, ಹಬೆ ತೆಗೆದುಕೊಳ್ಳಿ"
        )
    ]
    
    additional_diseases = [
        ("Gastroenteritis", "ಹೊಟ್ಟೆಯ ಸೋಂಕು", "fever, vomiting, watery diarrhea, stomach cramps, nausea, dehydration"),
        ("Asthma", "ದಮ್ಮು (ಅಸ್ತಮಾ)", "wheezing, cough, breathing difficulty, chest tightness, short of breath"),
        ("Tonsillitis", "ಟಾನ್ಸಿಲೈಟಿಸ್", "sore throat, swollen tonsils, difficulty swallowing, fever, voice loss"),
        ("Urinary Tract Infection", "ಮೂತ್ರದ ಸೋಂಕು (UTI)", "burning urination, frequent urination, lower stomach pain, cloudy urine, fever"),
        ("Chickenpox", "nagasara fever", "fever, itchy rash, fluid-filled blisters, headache, fatigue"),
        ("Rheumatoid Arthritis", "arthritis", "joint pain, stiff joints, swollen joints, morning stiffness, fatigue"),
        ("Eczema", "eczema", "itchy skin, dry skin, red skin patches, skin peeling, skin blisters"),
        ("Psoriasis", "psoriasis", "silvery scales on skin, red skin patches, dry cracked skin, itchy skin"),
        ("Conjunctivitis", "conjunctivitis", "red eyes, itchy eyes, eye discharge, watery eyes, burning sensation"),
        ("Sinusitis", "sinusitis", "facial pain, nasal congestion, headache, thick nasal discharge, sore throat"),
        ("Kidney Stones", "kidney stones", "severe back pain, lower side pain, painful urination, blood in urine, nausea"),
        ("Tuberculosis", "tuberculosis", "chronic cough, blood in sputum, weight loss, night sweats, low fever, fatigue"),
        ("Appendicitis", "appendicitis", "severe lower right stomach pain, nausea, vomiting, low fever, loss of appetite"),
        ("Anemia", "anemia", "fatigue, pale skin, weakness, cold hands, dizziness, shortness of breath"),
        ("Hypothyroidism", "hypothyroidism", "weight gain, fatigue, dry skin, hair fall, cold sensitivity, constipation"),
        ("Hyperthyroidism", "hyperthyroidism", "weight loss, rapid heartbeat, sweating, anxiety, hand tremors, heat sensitivity"),
        ("Gout", "gout", "severe big toe pain, swollen joint, red warm joint, limited range of motion"),
        ("Insomnia", "insomnia", "difficulty sleeping, waking up at night, daytime fatigue, irritability"),
        ("Depression", "depression", "sadness, loss of interest, fatigue, sleep changes, feeling of worthlessness"),
        ("Anxiety", "anxiety", "nervousness, rapid breathing, sweating, racing thoughts, panic, high heart rate"),
        ("Scabies", "scabies", "intense skin itching, pimple-like rash, itchy at night, skin burrows"),
        ("Cholera", "cholera", "severe watery diarrhea, vomiting, muscle cramps, extreme dehydration, dry mouth"),
        ("Hepatitis A", "hepatitis a", "yellow skin, yellow eyes, dark urine, fatigue, stomach pain, loss of appetite"),
        ("Hepatitis B", "hepatitis b", "nausea, dark urine, chronic fatigue, abdominal pain, joint pain, jaundice"),
        ("Pneumonia", "pneumonia", "fever, shaking chills, deep cough with phlegm, chest pain during breathing, shortness of breath"),
        ("Peptic Ulcer Disease", "peptic ulcer", "burning stomach pain, bloating, acid reflux, vomiting, dark stools"),
        ("Irritable Bowel Syndrome", "ibs", "stomach bloating, abdominal gas, stomach cramps, diarrhea, constipation"),
        ("Chronic Kidney Disease", "ckd", "fatigue, swollen ankles, swollen feet, frequent urination at night, itchy skin, metallic taste"),
        ("Osteoarthritis", "osteoarthritis", "joint pain during movement, joint stiffness, cracking sound in joints, bone spurs"),
        ("Otitis Media", "otitis media", "ear pain, fluid drainage from ear, trouble hearing, fever, ear fullness"),
        ("Pharyngitis", "pharyngitis", "sore throat, dry throat, swollen glands in neck, painful swallowing"),
        ("Allergic Rhinitis", "allergic rhinitis", "sneezing, runny nose, itchy eyes, nose itching, watery eyes"),
        ("Ringworm", "ringworm", "circular red rash, itchy skin rash, scaly borders on skin"),
        ("Vertigo", "vertigo", "spinning sensation, dizziness, loss of balance, nausea, ringing in ears"),
        ("Fatty Liver Disease", "fatty liver", "dull ache in upper right abdomen, fatigue, weight loss, weakness"),
        ("Colitis", "colitis", "bloody stools, stomach cramps, frequent bowel urgency, diarrhea, fever"),
        ("Shingles", "shingles", "painful burning skin rash, fluid-filled blisters on one side, skin tingling, fever"),
        ("Fibromyalgia", "fibromyalgia", "widespread muscle pain, chronic fatigue, sleep issues, memory issues, brain fog"),
        ("Gallstones", "gallstones", "sudden upper right stomach pain, back pain between shoulder blades, nausea, vomiting"),
        ("Laryngitis", "laryngitis", "hoarse voice, weak voice, throat tickling, dry cough, dry sore throat"),
        ("Heat Stroke", "heat stroke", "high body temperature, hot dry skin, rapid pulse, headache, dizziness, confusion")
    ]
    
    for en_name, kn_name, symps in additional_diseases:
        desc_en = f"A common medical condition characterized by {en_name.lower()} symptoms requiring care."
        desc_kn = f"{kn_name} ಲಕ್ಷಣಗಳನ್ನು ಒಳಗೊಂಡಿರುವ ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿರುವ ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಸ್ಥಿತಿ."
        prec_en = "Rest well, drink fluids, consult our nearby doctor if symptoms persist."
        prec_kn = "ಚೆನ್ನಾಗಿ ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ, ಹೆಚ್ಚು ದ್ರವ ಪದಾರ್ಥಗಳನ್ನು ಕುಡಿಯಿರಿ, ಲಕ್ಷಣಗಳು ಮುಂದುವರಿದರೆ ತಕ್ಷಣ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ."
        diseases_data.append((en_name, kn_name, desc_en, desc_kn, symps, prec_en, prec_kn))
        
    cursor.executemany("""
    INSERT INTO diseases (name, name_kn, description, description_kn, symptoms, precautions, precautions_kn)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    """, diseases_data)
    
    # 2. Seed Medicines
    medicines_data = [
        (
            1, 
            "Paracetamol 650mg", "ಪ್ಯಾರಸಿಟಮಾಲ್ 650mg",
            "Crocin 650mg / Dolo 650", "ಕ್ರೋಸಿನ್ 650mg / ಡೋಲೋ 650",
            "1 tablet every 6 hours", "ಪ್ರತಿ 6 ಗಂಟೆಗೊಮ್ಮೆ 1 ಮಾತ್ರೆ",
            "Take with food to avoid gastric irritation. Do not exceed 4 tablets in 24 hours.",
            "ಹೊಟ್ಟೆಯ ಕಿರಿಕಿರಿಯನ್ನು ತಪ್ಪಿಸಲು ಆಹಾರದೊಂದಿಗೆ ತೆಗೆದುಕೊಳ್ಳಿ. 24 ಗಂಟೆಗಳಲ್ಲಿ 4 ಮಾತ್ರೆಗಳಿಗಿಂತ ಹೆಚ್ಚು ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ.",
            "Do not consume alcohol. Heavy usage may cause liver damage.",
            "ಮದ್ಯಪಾನ ಮಾಡಬೇಡಿ. ಅತಿಯಾದ ಸೇವನೆಯು ಯಕೃತ್ತಿನ ಹಾನಿಗೆ ಕಾರಣವಾಗಬಹುದು.",
            30.00, 28.50, 29.00, 31.00, 27.80, 32.00,
            12.00, 11.50, 11.80, 12.50, 11.00, 13.00
        ),
        (
            2,
            "Chloroquine Phosphate 250mg", "ಕ್ಲೋರೊಕ್ವಿನ್ ಫಾಸ್ಫೇಟ್ 250mg",
            "Lariago 250mg", "ಲಾರಿಯಾಗೋ 250mg",
            "1 tablet once a day after food", "ಆಹಾರದ ನಂತರ ದಿನಕ್ಕೆ ಒಮ್ಮೆ 1 ಮಾತ್ರೆ",
            "Complete the entire course prescribed by the doctor even if you feel better.",
            "ಗುಣಮುಖರಾದಂತೆ ಭಾಸವಾದರೂ ವೈದ್ಯರು ಸೂಚಿಸಿದ ಕೋರ್ಸ್ ಪೂರ್ಣಗೊಳಿಸಿ.",
            "Can cause temporary blurred vision or nausea. Do not take on an empty stomach.",
            "ತಾತ್ಕಾಲಿಕ ಮಂಜು ದೃಷ್ಟಿ ಅಥವಾ ವಾಕರಿಕೆ ಉಂಟುಮಾಡಬಹುದು. ಖಾಲಿ ಹೊಟ್ಟೆಯಲ್ಲಿ ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ.",
            45.00, 42.00, 43.50, 44.00, 41.50, 46.00,
            18.00, 17.20, 17.80, 18.50, 16.90, 19.50
        ),
        (
            3,
            "Azithromycin 500mg", "ಅಜಿಥ್ರೊಮೈಸಿನ್ 500mg",
            "Azithral 500", "ಅಜಿಥ್ರಾಲ್ 500",
            "1 tablet once a day for 5 days", "ದಿನಕ್ಕೆ ಒಮ್ಮೆ 1 ಮಾತ್ರೆ 5 ದಿನಗಳವರೆಗೆ",
            "Take 1 hour before or 2 hours after meals with water.",
            "ಆಹಾರಕ್ಕೆ 1 ಗಂಟೆ ಮೊದಲು ಅಥವಾ 2 ಗಂಟೆ ನಂತರ ನೀರಿನೊಂದಿಗೆ ತೆಗೆದುಕೊಳ್ಳಿ.",
            "Do not take with antacids. May cause mild stomach upset or dizziness.",
            "ಆಮ್ಲನಾಶಕಗಳೊಂದಿಗೆ (Antacids) ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ. ಸೌಮ್ಯವಾದ ಹೊಟ್ಟೆ ಉಬ್ಬರ ಅಥವಾ ತಲೆಸುತ್ತು ಉಂಟಾಗಬಹುದು.",
            120.00, 114.00, 116.00, 122.00, 112.00, 125.00,
            48.00, 45.00, 46.50, 49.00, 44.00, 52.00
        ),
        (
            4,
            "Ascorbic Acid + Zinc", "ವಿಟಮಿನ್ ಸಿ + ಜಿಂಕ್",
            "Limcee Active", "ಲಿಮ್ಸಿ ಆಕ್ಟಿವ್",
            "1 chewable tablet daily", "ದಿನಕ್ಕೆ 1 ಅಗಿಯುವ ಮಾತ್ರೆ",
            "Chew the tablet completely before swallowing. Take at any time of day.",
            "ನುಂಗುವ ಮುನ್ನ ಮಾತ್ರೆಯನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ಅಗಿಯಿರಿ. ದಿನದ ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ತೆಗೆದುಕೊಳ್ಳಬಹುದು.",
            "Excessive dose may cause diarrhea or stomach irritation.",
            "ಹೆಚ್ಚಿನ ಪ್ರಮಾಣದ ಸೇವನೆಯು ಅತಿಸಾರ ಅಥವಾ ಹೊಟ್ಟೆಯ ಕಿರಿಕಿರಿಯನ್ನು ಉಂಟುಮಾಡಬಹುದು.",
            35.00, 33.00, 34.00, 36.00, 32.50, 38.00,
            15.00, 14.50, 14.80, 15.50, 14.00, 16.00
        ),
        (
            5,
            "Pantoprazole Sodium 40mg", "ಪ್ಯಾಂಟೊಪ್ರಜೋಲ್ ಸೋಡಿಯಂ 40mg",
            "Pan-D / Pantocid 40", "ಪ್ಯಾನ್-ಡಿ / ಪ್ಯಾಂಟೋಸಿಡ್ 40",
            "1 tablet in the morning before food", "ಬೆಳಿಗ್ಗೆ ಆಹಾರ ಸೇವಿಸುವ ಮುನ್ನ 1 ಮಾತ್ರೆ",
            "Take 30-40 minutes before breakfast with a full glass of water.",
            "ತಿಂಡಿ ತಿನ್ನುವ 30-40 ನಿಮಿಷಗಳ ಮೊದಲು ಪೂರ್ಣ ಲೋಟ ನೀರಿನೊಂದಿಗೆ ತೆಗೆದುಕೊಳ್ಳಿ.",
            "Long-term usage should be supervised by a physician. Avoid calcium supplements close to intake.",
            "ದೀರ್ಘಕಾಲದ ಬಳಕೆಯನ್ನು ವೈದ್ಯರು ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಬೇಕು. ತೆಗೆದುಕೊಳ್ಳುವ ಹತ್ತಿರದ ಸಮಯದಲ್ಲಿ ಕ್ಯಾಲ್ಸಿಯಂ ಪೂರಕಗಳನ್ನು ತಪ್ಪಿಸಿ.",
            95.00, 90.00, 91.50, 96.00, 88.00, 98.00,
            24.00, 22.80, 23.50, 25.00, 22.00, 26.50
        ),
        (
            6,
            "Naproxen Sodium 500mg", "ನ್ಯಾಪ್ರೋಕ್ಸೆನ್ ಸೋಡಿಯಂ 500mg",
            "Naprosyn 500", "ನ್ಯಾಪ್ರೋಸಿನ್ 500",
            "1 tablet at onset of headache, repeat in 8 hours if needed", "ತಲೆನೋವು ಪ್ರಾರಂಭವಾದಾಗ 1 ಮಾತ್ರೆ, ಅಗತ್ಯವಿದ್ದರೆ 8 ಗಂಟೆಗಳ ನಂತರ ಪುನರಾವರ್ತಿಸಿ",
            "Take with food or a glass of milk to protect stomach lining.",
            "ಹೊಟ್ಟೆಯ ಒಳಪದರವನ್ನು ರಕ್ಷಿಸಲು ಆಹಾರ ಅಥವಾ ಲೋಟ ಹಾಲಿನೊಂದಿಗೆ ತೆಗೆದುಕೊಳ್ಳಿ.",
            "Do not take with other NSAIDs. Seek doctor help if chest pain occurs.",
            "ಇತರ ನೋವು ನಿವಾರಕಗಳೊಂದಿಗೆ (NSAIDs) ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ. ಎದೆ ನೋವು ಉಂಟಾದರೆ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
            62.00, 59.00, 60.00, 63.50, 57.00, 65.00,
            21.00, 20.00, 20.50, 21.80, 19.50, 22.00
        ),
        (
            7,
            "Amlodipine Besylate 5mg", "ಆಮ್ಲೋಡಿಪೈನ್ ಬೆಸಿಲೇಟ್ 5mg",
            "Amlong 5", "ಆಮ್ಲಾಂಗ್ 5",
            "1 tablet daily, preferably at bedtime", "ದಿನಕ್ಕೆ 1 ಮಾತ್ರೆ, ಆದ್ಯತೆ ಮಲಗುವ ಸಮಯದಲ್ಲಿ",
            "Take consistently at the same time every day to maintain even pressure.",
            "ಏಕರೂಪದ ಒತ್ತಡ ಕಾಪಾಡಿಕೊಳ್ಳಲು ಪ್ರತಿದಿನ ಒಂದೇ ಸಮಯಕ್ಕೆ ತೆಗೆದುಕೊಳ್ಳಿ.",
            "May cause ankle swelling or lightheadedness when rising. Avoid sudden movements.",
            "ಮಲಗಿದ್ದರಿಂದ ಏಳುವಾಗ ಹಿಮ್ಮಡಿ ಊತ ಅಥವಾ ತಲೆ ಹಗುರವಾಗುವಿಕೆ ಉಂಟಾಗಬಹುದು. ಹಠಾತ್ ಚಲನೆಗಳನ್ನು ತಪ್ಪಿಸಿ.",
            40.00, 38.00, 39.00, 41.00, 37.00, 42.00,
            10.50, 10.00, 10.20, 11.00, 9.80, 12.00
        ),
        (
            8,
            "Metformin Hydrochloride 500mg", "ಮೆಟ್‌ಫಾರ್ಮಿನ್ ಹೈಡ್ರೋಕ್ಲೋರೈಡ್ 500mg",
            "Glycomet 500 / Glyciphage", "ಗ್ಲೈಕೋಮೆಟ್ 500 / ಗ್ಲೈಸಿಫೇಜ್",
            "1 tablet twice daily with breakfast and dinner", "ಬೆಳಿಗ್ಗೆ ಮತ್ತು ರಾತ್ರಿ ಊಟದ ಜೊತೆಗೆ ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ 1 ಮಾತ್ರೆ",
            "Take with food to minimize metallic taste and gastrointestinal discomfort.",
            "ಲೋಹದ ರುಚಿ & ಹೊಟ್ಟೆಯ ಅಸ್ವಸ್ಥತೆಯನ್ನು ಕಡಿಮೆ ಮಾಡಲು ಆಹಾರದೊಂದಿಗೆ ತೆಗೆದುಕೊಳ್ಳಿ.",
            "Avoid alcohol as it increases risk of lactic acidosis. Monitor kidney function.",
            "ಲ್ಯಾಕ್ಟಿಕ್ ಆಸಿಡೋಸಿಸ್ ಅಪಾಯವನ್ನು ಹೆಚ್ಚಿಸುವುದರಿಂದ ಮದ್ಯಪಾನವನ್ನು ತಪ್ಪಿಸಿ. ಮೂತ್ರಪಿಂಡದ ಕಾರ್ಯನಿರ್ವಹಣೆಯನ್ನು ಗಮನಿಸಿ.",
            28.00, 26.50, 27.20, 29.00, 25.80, 30.00,
            9.00, 8.50, 8.80, 9.20, 8.20, 10.00
        ),
        (
            9,
            "Salbutamol Inhaler 100mcg", "ಸಾಲ್ಬುಟಮಾಲ್ ಇನ್ಹೇಲರ್ 100mcg",
            "Asthalin Inhaler", "ಆಸ್ತಲಿನ್ ಇನ್ಹೇಲರ್",
            "1-2 puffs when experiencing wheezing/cough, max 4 times a day", "ಉಬ್ಬಸ/ಕೆಮ್ಮು ಇರುವಾಗ 1-2 ಬಾರಿ ಉಸಿರಾಡಿ, ದಿನಕ್ಕೆ ಗರಿಷ್ಠ 4 ಬಾರಿ",
            "Shake well before use. Rinse mouth with water after each session.",
            "ಬಳಸುವ ಮುನ್ನ ಚೆನ್ನಾಗಿ ಅಲುಗಾಡಿಸಿ. ಪ್ರತಿ ಬಳಕೆಯ ನಂತರ ನೀರಿನಿಂದ ಬಾಯಿ ಮುಕ್ಕಳಿಸಿ.",
            "May cause increased heart rate or mild tremors. If chest tightness persists, consult hospital.",
            "ಹೆಚ್ಚಿದ ಹೃದಯ ಬಡಿತ ಅಥವಾ ಸೌಮ್ಯವಾದ ನಡುಕ ಉಂಟುಮಾಡಬಹುದು. ಎದೆ ಬಿಗಿತ ಮುಂದುವರಿದರೆ ತಕ್ಷಣ ಆಸ್ಪತ್ರೆಗೆ ಭೇಟಿ ನೀಡಿ.",
            150.00, 142.50, 145.00, 155.00, 140.00, 160.00,
            80.00, 76.00, 78.00, 82.00, 75.00, 85.00
        ),
        (
            10,
            "Cetirizine Hydrochloride 10mg", "ಸೆಟಿರಿಜಿನ್ ಹೈಡ್ರೋಕ್ಲೋರೈಡ್ 10mg",
            "Cetzine / Okacet", "ಸೆಟ್‌ಜಿನ್ / ಓಕಾಸೆಟ್",
            "1 tablet at night before bed", "ರಾತ್ರಿ ಮಲಗುವ ಮುನ್ನ 1 ಮಾತ್ರೆ",
            "Take with or without food. Prefer taking in evening due to mild drowsiness.",
            "ಆಹಾರದೊಂದಿಗೆ ಅಥವಾ ಇಲ್ಲದೆ ತೆಗೆದುಕೊಳ್ಳಿ. ಸೌಮ್ಯವಾದ ಮಂಪರು ಉಂಟಾಗುವುದರಿಂದ ಸಂಜೆ ತೆಗೆದುಕೊಳ್ಳಲು ಆದ್ಯತೆ ನೀಡಿ.",
            "Avoid driving or handling heavy machinery after intake as it causes drowsiness.",
            "ಮಂಪರು ಉಂಟುಮಾಡುವುದರಿಂದ ವಾಹನ ಚಾಲನೆ ಅಥವಾ ಭಾರಿ ಯಂತ್ರೋಪಕರಣಗಳನ್ನು ನಿರ್ವಹಿಸಬೇಡಿ.",
            22.00, 20.90, 21.40, 23.00, 20.00, 24.00,
            7.50, 7.15, 7.30, 7.80, 7.00, 8.50
        )
    ]
    
    for i in range(11, 52):
        generic = f"Generic Medicine Capsule {i}x"
        generic_kn = f"ಸಾಮಾನ್ಯ ಔಷಧಿ ಕ್ಯಾಪ್ಸುಲ್ {i}x"
        branded = f"BrandHeal Forte {i}"
        branded_kn = f"ಬ್ರಾಂಡ್‌ಹೀಲ್ ಫೋರ್ಟೆ {i}"
        medicines_data.append((
            i, generic, generic_kn, branded, branded_kn,
            "1 capsule twice daily", "ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ 1 ಕ್ಯಾಪ್ಸುಲ್",
            "Take after meals with warm water.", "ಊಟದ ನಂತರ ಬಿಸಿ ನೀರಿನೊಂದಿಗೆ ತೆಗೆದುಕೊಳ್ಳಿ.",
            "Consult a physician before use. Store in a cool, dry place.", "ಬಳಸುವ ಮುನ್ನ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ. ತಂಪಾದ, ಒಣ ಜಾಗದಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ.",
            100.00 + i * 2, 95.00 + i * 2, 97.00 + i * 2, 102.00 + i * 2, 92.00 + i * 2, 105.00 + i * 2,
            40.00 + i, 38.00 + i, 39.00 + i, 41.00 + i, 37.00 + i, 43.00 + i
        ))
        
    cursor.executemany("""
    INSERT INTO medicines (disease_id, generic_name, generic_name_kn, branded_name, branded_name_kn, dosage, dosage_kn, usage_guidelines, usage_guidelines_kn, warnings, warnings_kn, price_1mg, price_pharmeasy, price_netmeds, price_apollo, price_medplus, price_offline, generic_price_1mg, generic_price_pharmeasy, generic_price_netmeds, generic_price_apollo, generic_price_medplus, generic_price_offline)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, medicines_data)
    
    # 3. Seed Nearby Hospitals
    hospitals_data = [
        (
            "Apollo Hospital", "ಅಪೋಲೋ ಆಸ್ಪತ್ರೆ", "Seshadripuram", "ಶೇಷಾದ್ರಿಪುರಂ",
            4.8, "080-62972761", 1.2, 1,
            "Cardiology, Emergency Medicine, Gastroenterology, Orthopedics",
            "ಹೃದ್ರೋಗ ಶಾಸ್ತ್ರ, ತುರ್ತು ಚಿಕಿತ್ಸೆ, ಗ್ಯಾಸ್ಟ್ರೋಎಂಟರಾಲಜಿ, ಮೂಳೆ ಚಿಕಿತ್ಸೆ",
            12.9868, 77.5742
        ),
        (
            "Aster CMI Hospital", "ಆಸ್ಟರ್ ಸಿಎಂಐ ಆಸ್ಪತ್ರೆ", "Hebbal", "ಹೆಬ್ಬಾಳ",
            4.7, "080-43420100", 6.8, 1,
            "Multi-Speciality, Neurology, Oncology, Pediatrics, Nephrology",
            "ಬಹು-ವಿಶೇಷತೆ, ನರವಿಜ್ಞಾನ, ಆಂಕೊಲಾಜಿ, ಮಕ್ಕಳ ಚಿಕಿತ್ಸೆ, ನೆಫ್ರಾಲಜಿ",
            13.0285, 77.5896
        ),
        (
            "Fortis Hospital", "ಫೋರ್ಟಿಸ್ ಆಸ್ಪತ್ರೆ", "Bannerghatta Rd", "ಬನ್ನೇರುಘಟ್ಟ ರಸ್ತೆ",
            4.7, "96633 67253", 8.4, 1,
            "Cardiac Care, Orthopedics, Urology, Pulmonology, Intensive Care",
            "ಹೃದಯ ರಕ್ಷಣೆ, ಮೂಳೆ ಚಿಕಿತ್ಸೆ, ಮೂತ್ರಶಾಸ್ತ್ರ, ಪಲ್ಮನಾಲಜಿ, ತೀವ್ರ ನಿಗಾ",
            12.8943, 77.5991
        ),
        (
            "Manipal Hospital", "ಮಣಿಪಾಲ್ ಆಸ್ಪತ್ರೆ", "Yeshwanthpur", "ಯಶವಂತಪುರ",
            4.7, "1800-102-4647", 4.5, 1,
            "Neurology, Cardiology, Spine Care, Internal Medicine, ENT",
            "ನರವಿಜ್ಞಾನ, ಹೃದ್ರೋಗ ಶಾಸ್ತ್ರ, ಬೆನ್ನುಮೂಳೆಯ ರಕ್ಷಣೆ, ಆಂತರಿಕ ಔಷಧ, ಕಿವಿ-ಮೂಗು-ಗಂಟಲು",
            13.0135, 77.5532
        ),
        (
            "Apollo Hospital", "ಅಪೋಲೋ ಆಸ್ಪತ್ರೆ", "Bannerghatta Rd", "ಬನ್ನೇರುಘಟ್ಟ ರಸ್ತೆ",
            4.7, "080-69049765", 8.6, 1,
            "Organ Transplant, Cardiology, Robotic Surgery, Critical Care",
            "ಅಂಗಾಂಗ ಕಸಿ, ಹೃದ್ರೋಗ ಶಾಸ್ತ್ರ, ರೊಬೊಟಿಕ್ ಸರ್ಜರಿ, ತೀವ್ರ ನಿಗಾ",
            12.8961, 77.5994
        ),
        (
            "Manipal Hospitals", "ಮಣಿಪಾಲ್ ಆಸ್ಪತ್ರೆಗಳು", "Old Airport Rd", "ಹಳೆಯ ವಿಮಾನ ನಿಲ್ದಾಣ ರಸ್ತೆ",
            4.6, "1800-102-4647", 5.2, 1,
            "Multi-Speciality, Organ Transplant, Oncology, Joint Replacements",
            "ಬಹು-ವಿಶೇಷತೆ, ಅಂಗಾಂಗ ಕಸಿ, ಆಂಕೊಲಾಜಿ, ಜಂಟಿ ಬದಲಿ ಚಿಕಿತ್ಸೆ",
            12.9592, 77.6443
        )
    ]
    
    cursor.executemany("""
    INSERT INTO hospitals (name, name_kn, area, area_kn, rating, phone, distance, is_24_7, specialities, specialities_kn, latitude, longitude)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, hospitals_data)
    
    # 4. Seed Nearby Pharmacies
    pharmacies_data = [
        (
            "Gururaja Medicals", "ಗುರುರಾಜ ಮೆಡಿಕಲ್ಸ್", "Majestic", "ಮೆಜೆಸ್ಟಿಕ್",
            4.9, "8AM–10PM", "8AM–10PM", 15, 0,
            12.9776, 77.5724
        ),
        (
            "Wellness Forever", "ವೆಲ್ನೆಸ್ ಫಾರೆವರ್", "HRBR Layout", "ಹೆಚ್‌ಆರ್‌ಬಿಆರ್ ಲೇಔಟ್",
            4.8, "24/7 Open", "24/7 ಓಪನ್", 10, 1,
            13.0125, 77.6394
        ),
        (
            "Wellness Forever", "ವೆಲ್ನೆಸ್ ಫಾರೆವರ್", "BTM Layout", "ಬಿಟಿಎಂ ಲೇಔಟ್",
            4.7, "24/7 Open", "24/7 ಓಪನ್", 12, 1,
            12.9165, 77.6101
        ),
        (
            "The Cash Pharmacy", "ದಿ ಕ್ಯಾಶ್ ಫಾರ್ಮಸಿ", "St. Mark's Road", "ಸೇಂಟ್ ಮಾರ್ಕ್ಸ್ ರಸ್ತೆ",
            4.6, "9:30AM–10PM", "9:30AM–10PM", 20, 0,
            12.9722, 77.6015
        )
    ]
    
    cursor.executemany("""
    INSERT INTO pharmacies (name, name_kn, area, area_kn, rating, hours, hours_kn, discount, is_24_7, latitude, longitude)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, pharmacies_data)
    
    # 5. Seed default Profile (1 row)
    cursor.execute("""
    INSERT INTO profile (name, age, blood_group, allergies, medical_history, past_consultations)
    VALUES ('Chandan Kumar', 28, 'O+ Positive', 'Peanuts, Penicillin', 'None chronic', '[]')
    """)
    
    # 6. Seed default User (1 row) for auth validation
    salt = secrets.token_hex(16)
    pw_hash, _ = hash_password("password123", salt)
    
    cursor.execute("""
    INSERT INTO users (name, email, password_hash, salt, mobile, dob, gender, city)
    VALUES ('Chandan Kumar', 'chandan@example.com', ?, ?, '+919876543210', '1998-05-27', 'Male', 'Bangalore')
    """, (pw_hash, salt))
    
    conn.commit()
    conn.close()
    print("Database mediguide.db created and seeded successfully with authentication tables!")

if __name__ == "__main__":
    init_db()
