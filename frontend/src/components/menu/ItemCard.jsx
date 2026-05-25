const ItemCard = ({ item, onAdd }) => {

  const imageUrl = item.image_url
    ? `http://localhost:5000/uploads/${item.image_url}`
    : "https://via.placeholder.com/300";

  return (
    <div className="break-inside-avoid mb-4 bg-white rounded-2xl shadow">

      <img
        src={imageUrl}
        alt="food"
        className="w-full h-48 object-cover rounded-t-2xl"
        onError={(e) => {
          e.target.src = "https://via.placeholder.com/300";
        }}
      />

      <div className="p-3">
        <h3 className="font-semibold text-lg">{item.name}</h3>

        <p className="text-gray-500">₹{item.price}</p>

        <button
          onClick={() => onAdd(item.id)}
          className="mt-2 w-full bg-green-500 text-white py-2 rounded"
        >
          Add
        </button>
      </div>
    </div>
  );
};

export default ItemCard;