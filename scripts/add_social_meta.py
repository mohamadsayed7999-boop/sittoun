"""يضيف وسوم المشاركة والـcanonical لصفحات الجذر.

يعمل على الملفات كما هي في الشجرة وقت التشغيل: يصلح og:url، ويضيف
canonical وog:image وog:image:alt وtwitter:card لو مش موجودين.
لا يغيّر أي نص ظاهر للمستخدم.
"""
import os
import re

BASE = 'https://mohamadsayed7999-boop.github.io/sittoun/'
IMAGE = BASE + 'assets/share/og-default.png'
IMAGE_ALT = 'ستّون — خلاصة كل كتاب في ستين ثانية'

PAGES = ['index.html', 'library.html', 'free-books.html', 'videos.html', 'tool.html',
         'about.html', 'contact.html', 'privacy.html', 'terms.html', 'copyright.html', 'share.html', 'study.html']


def page_url(name):
    return BASE if name == 'index.html' else BASE + name


def ensure(html, name):
    url = page_url(name)
    changed = []

    # 1. canonical
    if 'rel="canonical"' not in html:
        html = html.replace('</head>', '<link rel="canonical" href="%s"/>\n</head>' % url, 1)
        changed.append('canonical')

    # 2. og:url: replace existing (wrong) value or add
    m = re.search(r'<meta[^>]*property="og:url"[^>]*>', html)
    if m:
        if 'content="%s"' % url not in m.group(0):
            html = html[:m.start()] + '<meta content="%s" property="og:url"/>' % url + html[m.end():]
            changed.append('og:url')
    else:
        html = html.replace('</head>', '<meta content="%s" property="og:url"/>\n</head>' % url, 1)
        changed.append('og:url')

    # 3. og:image
    if 'property="og:image"' not in html:
        block = ('<meta content="%s" property="og:image"/>\n'
                 '<meta content="1200" property="og:image:width"/>\n'
                 '<meta content="630" property="og:image:height"/>\n'
                 '<meta content="%s" property="og:image:alt"/>\n' % (IMAGE, IMAGE_ALT))
        html = html.replace('</head>', block + '</head>', 1)
        changed.append('og:image')

    # 4. twitter card -> large image
    if 'name="twitter:card"' in html:
        html = re.sub(r'<meta[^>]*name="twitter:card"[^>]*>',
                      '<meta content="summary_large_image" name="twitter:card"/>', html, count=1)
        changed.append('twitter:card')
    else:
        html = html.replace('</head>', '<meta content="summary_large_image" name="twitter:card"/>\n</head>', 1)
        changed.append('twitter:card')

    # 5. og:type
    if 'property="og:type"' not in html:
        html = html.replace('</head>', '<meta content="website" property="og:type"/>\n</head>', 1)
        changed.append('og:type')

    return html, changed


def main():
    os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    for name in PAGES:
        html = open(name, encoding='utf-8').read()
        new, changed = ensure(html, name)
        if new != html:
            open(name, 'w', encoding='utf-8').write(new)
        print(name, '->', ', '.join(changed) if changed else 'no change')


if __name__ == '__main__':
    main()
