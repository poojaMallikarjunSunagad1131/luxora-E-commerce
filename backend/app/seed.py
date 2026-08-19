import os
import sys
from pathlib import Path

# Add backend directory to path so imports work properly
sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.database import SessionLocal, Base, engine
from app.models import Product

def seed_db():
    db = SessionLocal()
    
    # Check if products already exist
    count = db.query(Product).count()
    if count <= 1:
        print(f"Current product count is {count}. Clearing and seeding premium products...")
        db.query(Product).delete()
        
        products = [
            # Watches
            Product(
                name="Vanguard Chrono Watch",
                description="A masterpiece of engineering, featuring a matte black finish, automatic chronograph movement, and an elegant sapphire glass casing.",
                price=24999.0,
                image_url="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
                category="Watches",
                stock=15
            ),
            Product(
                name="Aura Rose Gold Timepiece",
                description="Elegant rose gold watch with a minimalistic white dial and genuine Italian leather strap. Designed for modern luxury.",
                price=18500.0,
                image_url="https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80",
                category="Watches",
                stock=20
            ),
            # Jewellery
            Product(
                name="Orion Diamond Necklace",
                description="Crafted with pure 18k white gold and set with hand-selected brilliant-cut round diamonds. A timeless statement piece.",
                price=45000.0,
                image_url="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80",
                category="Jewellery",
                stock=5
            ),
            Product(
                name="Solitaire Pearl Earrings",
                description="Stunning South Sea pearls mounted on 18k yellow gold studs. Elevates any evening outfit with quiet sophistication.",
                price=12400.0,
                image_url="https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80",
                category="Jewellery",
                stock=10
            ),
            # Fashion
            Product(
                name="Signature Cashmere Coat",
                description="Made from 100% pure Mongolian cashmere. Offers unmatched warmth and a luxurious drape in a classic camel hue.",
                price=32000.0,
                image_url="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80",
                category="Fashion",
                stock=8
            ),
            Product(
                name="Noir Silk Evening Gown",
                description="Flowing Italian silk georgette dress with a draped cowl neckline and subtle side slit. Perfect for gala nights.",
                price=27500.0,
                image_url="https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80",
                category="Fashion",
                stock=6
            ),
            Product(
                name="Soho Double-Breasted Blazer",
                description="Tailored sharp blazer in a structural wool blend. Features peak lapels and matte gold buttons.",
                price=15800.0,
                image_url="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80",
                category="Fashion",
                stock=12
            ),
            # Accessories
            Product(
                name="Monolith Leather Backpack",
                description="Handcrafted full-grain calfskin backpack. Includes a padded laptop compartment and weather-resistant zippers.",
                price=14500.0,
                image_url="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
                category="Accessories",
                stock=18
            ),
            Product(
                name="Helios Aviator Sunglasses",
                description="Classic aviator frame in polished gold-plated titanium, fitted with polarized, scratch-resistant green lenses.",
                price=9200.0,
                image_url="https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
                category="Accessories",
                stock=25
            ),
            Product(
                name="Stella Suede Handbag",
                description="Premium Italian suede tote bag in a deep forest green. Spacious interior with gold tone lock closure.",
                price=21000.0,
                image_url="https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80",
                category="Accessories",
                stock=14
            )
        ]
        
        db.add_all(products)
        db.commit()
        print("Database successfully seeded with luxury products!")
    else:
        print(f"Database already has {count} products. Skipping seeding.")
    db.close()

if __name__ == "__main__":
    seed_db()
