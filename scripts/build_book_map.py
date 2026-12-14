"""يبني data/book-map.json من assets/data/index.json.

الخريطة تربط معرّف كل كتاب بملف الدفعة التي تحتويه، حتى تفتح صفحة
book.html?id=... دفعة واحدة صغيرة بدل تحميل assets/data/index.json كله (٣.٩ ميجا).

شغّله بعد أي إضافة كتب ثم انشر:
    python3 scripts/build_book_map.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX = os.path.join(ROOT, 'assets', 'data', 'index.json')
OUT = os.path.join(ROOT, 'data', 'book-map.json')


def main():
    with open(INDEX, encoding='utf-8') as f:
        data = json.load(f)
    batches = []
    seen = {}
    books = {}
    for b in data.get('books', []):
        bid = b.get('id')
        path = b.get('batch')
        if not bid or not path:
            continue
        if path not in seen:
            seen[path] = len(batches)
            batches.append(path)
        books[bid] = seen[path]
    out = {'schema': 1, 'count': len(books), 'batches': batches, 'books': books}
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    print('books', len(books), 'batches', len(batches), 'bytes', os.path.getsize(OUT))


if __name__ == '__main__':
    main()
