import re

def check_ids():
    with open('orbit.js', 'r', encoding='utf-8') as f:
        js_content = f.read()

    with open('orbit.html', 'r', encoding='utf-8') as f:
        html_content = f.read()

    # Extract all $("id") from ui object
    ui_match = re.search(r'const ui = \{(.*?)\};', js_content, re.DOTALL)
    if not ui_match:
        print("Could not find ui object in orbit.js")
        return

    ui_str = ui_match.group(1)
    # Find all $("...") or $('...')
    ids = re.findall(r'\$\(["\']([^"\']+)["\']\)', ui_str)

    missing = []
    for id_val in ids:
        # Check if id="id_val" exists in html
        if f'id="{id_val}"' not in html_content and f"id='{id_val}'" not in html_content:
            missing.append(id_val)

    if missing:
        print("Missing IDs in HTML:")
        for m in missing:
            print(f"- {m}")
    else:
        print("All IDs found in HTML.")

if __name__ == '__main__':
    check_ids()
