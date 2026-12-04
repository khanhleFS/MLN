import shutil

try:
    with open(r'c:\Users\khanh\Downloads\MLN122_540.docx', 'rb') as f_in:
        with open(r'd:\MLN\MLN122_540_downloaded.docx', 'wb') as f_out:
            shutil.copyfileobj(f_in, f_out)
    print("Copied successfully")
except Exception as e:
    print(f"Error: {e}")

