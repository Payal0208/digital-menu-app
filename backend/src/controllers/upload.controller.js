export const uploadImage = (req, res) => {
  try {
    const file = req.file;

    res.json({
      message: "Image uploaded",
      filename: file.filename,
      url: `/uploads/${file.filename}`
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};