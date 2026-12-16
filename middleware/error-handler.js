function errorHandler(err, req, res, next) {
    console.error('Request failed:', {
        method: req.method,
        path: req.originalUrl,
        name: err.name,
        message: err.message,
        stack: err.stack,
    });

    if (err.code === 'ECONNREFUSED' && err.port === 5432) {
        console.error(
            'The database connection was refused. Is your database service running?'
        );
    }

    if (err.name === 'PrismaClientInitializationError') {
        console.error("Couldn't connect to the database. Is it running?");
    }

    res.status(500).json({
        message: 'Something went wrong.',
    });
}

module.exports = errorHandler;