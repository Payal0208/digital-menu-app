const CartItem = ({ item }) => {
  return (
    <div className="flex justify-between items-center bg-white p-3 mb-2 rounded shadow">
      <div>
        <h3 className="font-semibold">{item.name}</h3>
        <p>₹{item.price}</p>
      </div>

      <div>
        <p>x {item.quantity}</p>
      </div>
    </div>
  );
};

export default CartItem;