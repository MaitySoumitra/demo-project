
from fastapi import FastAPI, Depends
from database import engine, session
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from model import Product
import database_model
import utils.transport
import utils.session
database_model.Base.metadata.create_all(bind=engine)


app=FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"]
)

products=[
    
    Product(id=1, name="Phone", description="Redmi Phone", price=149, quantity=13),
    Product(id=2, name="Tv", description="32 inch LCD Tv", price=299, quantity=6),
    Product(id=3, name="Watch", description="Smart Watch", price=99, quantity=15),
    Product(id=4, name="Earphone", description="boat earphone", price=79, quantity=20),
    Product(id=5, name="Laptop", description="Hp Laptop", price=999, quantity=5),
    Product(id=6, name="Speaker", description="Bluettoth Spoeaker", price=99, quantity=120)
]
def get_db():
    db=session()
    try:
        yield db
    finally:
        db.close()

def init_db():
    db=session()
    count=db.query(database_model.Product).count()

    if count==0:
        for product in products:
            db.add(database_model.Product(**product.model_dump()))
            db.commit()
init_db()

@app.get("/")
def get_request():
    return "welcome to home page"


@app.get("/products")

def get_product(db:Session=Depends(get_db)):
    db_product=db.query(database_model.Product).all()
    return db_product

@app.get("/products/{id}")
def get_product(id:int, db:Session=Depends(get_db)):
    db_product=db.query(database_model.Product).filter(database_model.Product.id==id).first()
    if db_product:
        return db_product
    return "no product found"

@app.put("/products/{id}")
def update_product(id:int, product:Product, db:Session=Depends(get_db)):
    db_product=db.query(database_model.Product).filter(database_model.Product.id==id).first()
    if db_product:
        db_product.name=product.name
        db_product.description=product.description
        db_product.price=product.price
        db_product.quantity=product.quantity
        db.commit()
        return "product update"
    else:
        return "product not updated"
    
@app.post("/products")
def create_product(product:Product, db:Session=Depends(get_db)):
    db.add(database_model.Product(**product.model_dump()))
    db.commit()
    return product

@app.delete("/products/{id}")
def delete_product(id:int, db:Session=Depends(get_db)):
    db_product=db.query(database_model.Product).filter(database_model.Product.id==id).first()
    if db_product:
        db.delete(db_product)
        db.commit()
        return "product deleted"
    else:
        return "product not deleted"



    