import React from "react";

function CategorySelector({ category, setCategory, categories }) {
  return (
    <div className="category-selector">
      <label htmlFor="category">Select Dialect Category:</label>
      <select
        id="category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="category-select"
      >
        {categories.map((cat) => (
          <option key={cat} value={cat}>
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </option>
        ))}
      </select>
    </div>
  );
}

export default CategorySelector;
