# backend/quickfix/services/utils.py
from venv import logger
from PIL import Image
import io
import os
from django.conf import settings

def generate_thumbnail(image_field, size=(100, 100)):
    """
    Generate a thumbnail for an ImageField without using tkinter.
    """
    try:
        img = Image.open(image_field)
        img = img.convert('RGB')
        img.thumbnail(size, Image.Resampling.LANCZOS)
        thumb_io = io.BytesIO()
        img.save(thumb_io, format='JPEG', quality=85)
        thumb_io.seek(0)
        return thumb_io
    except Exception as e:
        logger.error(f"Error generating thumbnail: {str(e)}", exc_info=True)
        return None