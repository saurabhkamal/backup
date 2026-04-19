"""
Seed script — populates the DB with realistic demo data for one organization.
Run once after create_tables.py:
    python seed_data.py
"""
import asyncio
import random
from datetime import datetime, timedelta, timezone
from uuid import uuid4

from sqlalchemy.ext.asyncio import AsyncSession

from core.database import engine, AsyncSessionLocal
from core.security import hash_password
from models.organization import Organization
from models.user import User
from models.product import Product
from models.customer import Customer
from models.sales import SaleData
from models.event import ConsumerEvent
from models.feedback import Feedback
from models.sentiment import SentimentResult
from models.insight import Insight

# ── Config ────────────────────────────────────────────────────────────────────
ORG_NAME = "Demo Corp"
ORG_SLUG = "demo-corp"
ADMIN_EMAIL    = "admin@democorp.com"
ANALYST_EMAIL  = "analyst@democorp.com"
MARKETER_EMAIL = "marketer@democorp.com"
VIEWER_EMAIL   = "viewer@democorp.com"
ADMIN_PASSWORD = "password123"
NUM_PRODUCTS = 10
NUM_CUSTOMERS = 50
NUM_SALES = 200
NUM_EVENTS = 500
NUM_FEEDBACK = 60

NOW = datetime.now(timezone.utc)

PRODUCT_NAMES = [
    "Wireless Earbuds Pro", "Smart Watch Series X", "Portable Charger 20K",
    "Laptop Stand Adjustable", "Mechanical Keyboard TKL", "USB-C Hub 7-in-1",
    "Noise Cancelling Headphones", "4K Webcam Ultra", "Gaming Mouse RGB",
    "Monitor Light Bar",
]

FEEDBACK_SAMPLES = [
    ("Amazing product, works perfectly!", "positive", 0.92),
    ("Great quality, fast shipping.", "positive", 0.88),
    ("Exceeded my expectations!", "positive", 0.95),
    ("Very good, would recommend.", "positive", 0.85),
    ("Solid build quality.", "positive", 0.80),
    ("Decent product for the price.", "neutral", 0.55),
    ("Average, nothing special.", "neutral", 0.50),
    ("It works, but the instructions were unclear.", "neutral", 0.52),
    ("Okay quality, had to return once.", "neutral", 0.48),
    ("Arrived on time, meets expectations.", "neutral", 0.58),
    ("Stopped working after a week.", "negative", 0.15),
    ("Poor build quality, very disappointed.", "negative", 0.10),
    ("Not as described, returning.", "negative", 0.08),
    ("Customer support was unhelpful.", "negative", 0.20),
    ("Broke after first use.", "negative", 0.05),
]

INSIGHT_SAMPLES = [
    {
        "insight_type": "marketing",
        "priority": "high",
        "title": "Wireless Earbuds Pro driving 34% of revenue — increase ad spend",
        "description": (
            "Wireless Earbuds Pro accounts for 34% of total revenue over the last 30 days. "
            "Increasing paid acquisition spend by 20% on this SKU is projected to yield "
            "a 3.2x ROAS based on current conversion data."
        ),
    },
    {
        "insight_type": "retention",
        "priority": "high",
        "title": "Customer churn risk: 18% of buyers haven't returned in 60 days",
        "description": (
            "18% of customers who purchased in the 60–90 day window have not made a repeat "
            "purchase. A targeted win-back email campaign with a 10% discount voucher is "
            "recommended within the next 7 days."
        ),
    },
    {
        "insight_type": "product",
        "priority": "medium",
        "title": "USB-C Hub has high return rate — investigate quality issue",
        "description": (
            "The USB-C Hub 7-in-1 shows a 14% return rate, significantly above the 4% "
            "category average. Negative reviews mention connectivity drops. Recommend "
            "supplier quality audit and proactive customer outreach."
        ),
    },
    {
        "insight_type": "sales",
        "priority": "medium",
        "title": "Bundle opportunity: Keyboard + Mouse purchased together 41% of the time",
        "description": (
            "Mechanical Keyboard TKL and Gaming Mouse RGB are co-purchased 41% of the time. "
            "Creating a bundled SKU at a 5% discount is projected to increase average "
            "order value by $12.40."
        ),
    },
    {
        "insight_type": "marketing",
        "priority": "low",
        "title": "Weekend conversion rate 22% higher — shift campaign scheduling",
        "description": (
            "Conversion rates on Saturday and Sunday are 22% higher than weekday average. "
            "Shifting 30% of weekly ad budget to weekend day-parts could improve overall "
            "campaign efficiency without increasing total spend."
        ),
    },
]


def rand_date(days_back: int = 60) -> datetime:
    delta = random.randint(0, days_back * 24 * 60)
    return NOW - timedelta(minutes=delta)


async def seed(session: AsyncSession) -> None:
    print("Seeding organization and admin user...")

    # Organization
    org = Organization(id=str(uuid4()), name=ORG_NAME, slug=ORG_SLUG)
    session.add(org)
    await session.flush()

    # Users — one per role
    demo_users = [
        ("Demo Admin",    ADMIN_EMAIL,    "admin"),
        ("Demo Analyst",  ANALYST_EMAIL,  "analyst"),
        ("Demo Marketer", MARKETER_EMAIL, "marketer"),
        ("Demo Viewer",   VIEWER_EMAIL,   "viewer"),
    ]
    for name, email, role in demo_users:
        session.add(User(
            organization_id=org.id,
            email=email,
            name=name,
            role=role,
            hashed_password=hash_password(ADMIN_PASSWORD),
        ))
    await session.flush()

    print(f"  Org: {org.name} ({org.id})")
    for _, email, role in demo_users:
        print(f"  {role}: {email} / {ADMIN_PASSWORD}")

    # Products
    print(f"Seeding {NUM_PRODUCTS} products...")
    products = []
    for i, name in enumerate(PRODUCT_NAMES[:NUM_PRODUCTS]):
        p = Product(
            organization_id=org.id,
            external_id=f"SKU-{1000 + i}",
            name=name,
            category=random.choice(["Electronics", "Accessories", "Audio", "Peripherals"]),
            price=round(random.uniform(19.99, 299.99), 2),
            currency="USD",
        )
        session.add(p)
        products.append(p)
    await session.flush()

    # Customers
    print(f"Seeding {NUM_CUSTOMERS} customers...")
    customers = []
    for i in range(NUM_CUSTOMERS):
        c = Customer(
            organization_id=org.id,
            external_id=f"CUST-{2000 + i}",
            email_hash=f"hash_{uuid4().hex}",
            segment=random.choice(["high_value", "regular", "at_risk", "new"]),
        )
        session.add(c)
        customers.append(c)
    await session.flush()

    # Sales data
    print(f"Seeding {NUM_SALES} sales records...")
    for i in range(NUM_SALES):
        product = random.choice(products)
        qty = random.randint(1, 3)
        txn_at = rand_date(60)
        s = SaleData(
            organization_id=org.id,
            external_id=f"TXN-{3000 + i}",
            product_id=product.id,
            customer_id=random.choice(customers).id,
            amount=round(product.price * qty * random.uniform(0.9, 1.1), 2),
            quantity=qty,
            transaction_at=txn_at,
            ingested_at=NOW,
            created_at=txn_at,
        )
        session.add(s)
    await session.flush()

    # Consumer events
    print(f"Seeding {NUM_EVENTS} consumer events...")
    event_weights = [
        ("view", 0.50),
        ("add_to_cart", 0.25),
        ("purchase", 0.15),
        ("click", 0.07),
        ("search", 0.03),
    ]
    event_types = [e[0] for e in event_weights]
    event_probs = [e[1] for e in event_weights]

    for i in range(NUM_EVENTS):
        e = ConsumerEvent(
            organization_id=org.id,
            customer_id=random.choice(customers).id,
            product_id=random.choice(products).id,
            event_type=random.choices(event_types, weights=event_probs, k=1)[0],
            occurred_at=rand_date(30),
            ingested_at=NOW,
        )
        session.add(e)
    await session.flush()

    # Feedback + sentiment
    print(f"Seeding {NUM_FEEDBACK} feedback records with sentiment...")
    for i in range(NUM_FEEDBACK):
        text, sentiment, score = random.choice(FEEDBACK_SAMPLES)
        fb_at = rand_date(45)
        fb = Feedback(
            organization_id=org.id,
            external_id=f"FB-{4000 + i}",
            customer_id=random.choice(customers).id,
            product_id=random.choice(products).id,
            text=text,
            rating=random.randint(1, 5),
            source=random.choice(["website", "email", "survey", "app"]),
            submitted_at=fb_at,
            created_at=fb_at,
        )
        session.add(fb)
        await session.flush()

        sr = SentimentResult(
            organization_id=org.id,
            feedback_id=fb.id,
            sentiment=sentiment,
            score=round(score + random.uniform(-0.05, 0.05), 3),
            confidence=round(random.uniform(0.80, 0.99), 3),
            model_used="gpt-4o-mini",
            analyzed_at=fb_at,
        )
        session.add(sr)
    await session.flush()

    # AI insights
    print(f"Seeding {len(INSIGHT_SAMPLES)} AI insights...")
    for sample in INSIGHT_SAMPLES:
        ins = Insight(
            organization_id=org.id,
            type=sample["insight_type"],
            priority=sample["priority"],
            title=sample["title"],
            description=sample["description"],
            supporting_data={"source": "seed_data", "confidence": 0.85},
            source_agent="RecommendationAgent",
            model_used="gpt-4o",
            generated_at=NOW - timedelta(hours=random.randint(1, 12)),
            expires_at=NOW + timedelta(days=7),
        )
        session.add(ins)
    await session.flush()

    await session.commit()
    print("\n✅ Seed complete!")
    print(f"   Login: {ADMIN_EMAIL} / {ADMIN_PASSWORD}")
    print(f"   Org ID: {org.id}")


async def main() -> None:
    print("Starting seed...")
    async with AsyncSessionLocal() as session:
        await seed(session)
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
