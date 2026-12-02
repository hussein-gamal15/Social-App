
import "dotenv/config";
import app from "./app";
import connectDB from "./config/database";

const PORT = process.env.PORT || 3000;

const startServer = async () => {
     console.log(
        "JWT_ACCESS_SECRET loaded:",
        Boolean(process.env.JWT_ACCESS_SECRET)
    );
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();
