import mysql.connector

conn = mysql.connector.connect(host='localhost', user='root', password='', database='om_db123')
c = conn.cursor(dictionary=True)

# 1. Check Images table
c.execute('SELECT * FROM Images')
print("=== IMAGES TABLE ===")
for r in c.fetchall():
    print(r)

# 2. Check row counts
print("\n=== TABLE ROW COUNTS ===")
tables = ['food_items','product_items','tools_items','electric_items','agriculture_items','medical_items']
for t in tables:
    try:
        c.execute(f"SELECT COUNT(*) as cnt FROM {t}")
        r = c.fetchone()
        print(f"  {t}: {r['cnt']} rows")
    except Exception as e:
        print(f"  {t}: ERROR - {e}")

# 3. Check which image_IDs are used in product tables
print("\n=== IMAGE_ID USAGE IN PRODUCT TABLES ===")
for t in tables:
    try:
        c.execute(f"SELECT DISTINCT image_ID FROM {t} WHERE image_ID IS NOT NULL AND image_ID != ''")
        ids = [r['image_ID'] for r in c.fetchall()]
        print(f"  {t}: {ids}")
    except Exception as e:
        print(f"  {t}: ERROR - {e}")

conn.close()
