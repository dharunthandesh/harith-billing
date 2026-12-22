import os

images = [f for f in os.listdir('product_images') if f.endswith('.png')]
fly_images = [f for f in images if 'fly' in f or 'linnea' in f or 'warrior' in f or 'zapper' in f]
print(f"Total fly images: {len(fly_images)}")
for f in fly_images:
    print(" ", f)
