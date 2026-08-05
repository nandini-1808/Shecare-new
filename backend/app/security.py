import hashlib
import os
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.backends import default_backend
from cryptography.hazmat.primitives import padding

ENCRYPTION_KEY = os.getenv("ENCRYPTION_KEY", "default_fallback_key_for_development_32_chars")

def get_key() -> bytes:
    # SHA-256 hash of the ENCRYPTION_KEY to get exactly 32 bytes
    return hashlib.sha256(ENCRYPTION_KEY.encode('utf-8')).digest()

def encrypt(text: str) -> str:
    if not text:
        return ""
    try:
        key = get_key()
        iv = os.urandom(16)
        cipher = Cipher(algorithms.AES(key), modes.CBC(iv), backend=default_backend())
        encryptor = cipher.encryptor()
        
        # PKCS7 padding (AES block size is 128 bits / 16 bytes)
        padder = padding.PKCS7(128).padder()
        padded_data = padder.update(text.encode('utf-8')) + padder.finalize()
        
        ciphertext = encryptor.update(padded_data) + encryptor.finalize()
        return f"{iv.hex()}:{ciphertext.hex()}"
    except Exception as e:
        print(f"Encryption failed: {e}")
        return text

def decrypt(hash_str: str) -> str:
    if not hash_str:
        return ""
    try:
        parts = hash_str.split(":")
        if len(parts) != 2:
            return hash_str
        
        iv = bytes.fromhex(parts[0])
        ciphertext = bytes.fromhex(parts[1])
        key = get_key()
        
        cipher = Cipher(algorithms.AES(key), modes.CBC(iv), backend=default_backend())
        decryptor = cipher.decryptor()
        
        decrypted_padded = decryptor.update(ciphertext) + decryptor.finalize()
        
        # PKCS7 unpadding
        unpadder = padding.PKCS7(128).unpadder()
        decrypted_data = unpadder.update(decrypted_padded) + unpadder.finalize()
        
        return decrypted_data.decode('utf-8')
    except Exception as e:
        print(f"Decryption failed, returning raw string: {e}")
        return hash_str
