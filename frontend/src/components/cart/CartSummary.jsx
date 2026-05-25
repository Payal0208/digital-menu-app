const CartSummary = ({ total, onOrder }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black text-white p-4 flex justify-between items-center">
      <h2>Total: ₹{total}</h2>

      <button
        onClick={onOrder}
        className="bg-green-500 px-4 py-2 rounded"
      >
        Place Order
      </button>
    </div>
  );
};

export default CartSummary;