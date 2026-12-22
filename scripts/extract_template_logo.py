import pymupdf

doc = pymupdf.open('Harith_Garden_Quotation_Template.pdf')
print('Num pages:', len(doc))
page = doc[0]
imgs = page.get_images()
print('Images in template:', len(imgs))
for i, img in enumerate(imgs):
    xref = img[0]
    base_img = doc.extract_image(xref)
    print(f"Image {i}: format={base_img['ext']}, size={len(base_img['image'])} bytes")
    # Save logo
    with open(f"public/harith_logo_{i}.{base_img['ext']}", 'wb') as f:
        f.write(base_img['image'])
    with open(f"harith_logo_{i}.{base_img['ext']}", 'wb') as f:
        f.write(base_img['image'])
    print(f"Saved logo as harith_logo_{i}.{base_img['ext']}")
