class UploadController {
    // 上传单个图片
    async uploadImage(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: '请选择要上传的图片'
                });
            }

            res.json({
                success: true,
                data: {
                    filename: req.file.filename,
                    originalname: req.file.originalname,
                    url: `assets/products/${req.file.filename}`,
                    size: req.file.size
                }
            });

        } catch (error) {
            console.error('图片上传失败:', error);
            res.status(500).json({
                success: false,
                message: '图片上传失败'
            });
        }
    }

    // 上传多个图片
    async uploadImages(req, res) {
        try {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: '请选择要上传的图片'
                });
            }

            const files = req.files.map(file => ({
                filename: file.filename,
                originalname: file.originalname,
                url: `assets/products/${file.filename}`,
                size: file.size
            }));

            res.json({
                success: true,
                data: files
            });

        } catch (error) {
            console.error('图片上传失败:', error);
            res.status(500).json({
                success: false,
                message: '图片上传失败'
            });
        }
    }
}

module.exports = new UploadController();