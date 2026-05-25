import ItemCard from "./ItemCard";

const MenuGrid = ({ items, onAdd }) => {
  return (
    <div className="columns-2 md:columns-3 gap-4">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} onAdd={onAdd} />
      ))}
    </div>
  );
};

export default MenuGrid;