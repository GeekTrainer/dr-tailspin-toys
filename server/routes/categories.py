from flask import jsonify, Response, Blueprint
from models import db, Category
from sqlalchemy.orm import Query

# Create a Blueprint for categories routes
categories_bp = Blueprint('categories', __name__)

def get_categories_base_query() -> Query:
    return db.session.query(Category)

@categories_bp.route('/api/categories', methods=['GET'])
def get_categories() -> Response:
    # Get all categories ordered by name
    categories = get_categories_base_query().order_by(Category.name).all()
    
    # Convert results using the model's to_dict method
    categories_list = [category.to_dict() for category in categories]
    
    return jsonify(categories_list)

@categories_bp.route('/api/categories/<int:id>', methods=['GET'])
def get_category(id: int) -> tuple[Response, int] | Response:
    # Get category by ID
    category = get_categories_base_query().filter(Category.id == id).first()
    
    if not category:
        return jsonify({"error": "Category not found"}), 404
    
    return jsonify(category.to_dict())
