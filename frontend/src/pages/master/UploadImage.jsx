const UploadImage = ({ setMenuForm }) => {

  const handleImage = (e) => {

    const file = e.target.files[0];

    if (!file) return;

    setMenuForm((prev) => ({
      ...prev,
      image: file
    }));
  };

  return (
    <div className="mb-6">

      <input
        type="file"
        accept="image/*"
        onChange={handleImage}
        className="border p-4 rounded-2xl w-full"
      />

    </div>
  );
};

export default UploadImage;