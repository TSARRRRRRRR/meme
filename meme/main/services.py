from PIL import Image, ImageDraw, ImageFont
import os
from django.conf import settings
import uuid

def generate_meme(image_path, top_text, bottom_text, text_color="#FFFFFF", text_size=40):
    img = Image.open(image_path)
    draw = ImageDraw.Draw(img)
    
    try:
        font_path = "C:/Windows/Fonts/impact.ttf"
        if os.path.exists(font_path):
            font = ImageFont.truetype(font_path, text_size)
        else:
            font = ImageFont.truetype("arial.ttf", text_size)
    except:
        font = ImageFont.load_default()
    
    if text_color.startswith('#'):
        text_color = text_color[1:]
    r = int(text_color[0:2], 16)
    g = int(text_color[2:4], 16)
    b = int(text_color[4:6], 16)
    text_color_rgb = (r, g, b)
    
    def draw_text_with_outline(text, y_position):
        for dx in [-2, 0, 2]:
            for dy in [-2, 0, 2]:
                if dx == 0 and dy == 0:
                    continue
                draw.text((img.width // 2 + dx, y_position + dy), text, fill=(0, 0, 0), font=font, anchor="mm")
        
        draw.text((img.width // 2, y_position), 
                 text, fill=text_color_rgb, font=font, anchor="mm")
    
    if top_text:
        draw_text_with_outline(top_text, text_size + 10)
    
    if bottom_text:
        draw_text_with_outline(bottom_text, img.height - text_size - 10)
    
    output_filename = f"meme_{uuid.uuid4()}.png"
    output_path = os.path.join(settings.MEDIA_ROOT, 'memes/final', output_filename)
    
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    img.save(output_path, 'PNG')
    
    return f"memes/final/{output_filename}"