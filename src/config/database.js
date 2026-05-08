// src/config/database.js
// Kết nối SQL Server - hỗ trợ cả Windows Authentication và SQL Server Authentication

const sql = require('mssql');
const dotenv = require('dotenv');
dotenv.config();

const getSqlConfig = () => {
    const server = process.env.DB_SERVER || 'localhost';
    const database = process.env.DB_NAME || 'SpendeeDB';
    const trustedConnection = process.env.DB_TRUSTED_CONNECTION !== 'false';
    const user = process.env.DB_USER;
    const password = process.env.DB_PASSWORD;

    if (trustedConnection) {
        try {
            const msnodesqlv8 = require('msnodesqlv8');
            return {
                connectionString: `Driver={ODBC Driver 18 for SQL Server};Server=${server};Database=${database};Trusted_Connection=yes;TrustServerCertificate=yes;`,
                pool: { max: 10, min: 0, idleTimeoutMillis: 30000, acquireTimeoutMillis: 30000 },
                connectionTimeout: 30000,
                requestTimeout: 0
            };
        } catch (_) {
            // Fallback to mssql with Windows Auth via mssql
        }
    }

    return {
        server: server,
        database: database,
        user: user || '',
        password: password || '',
        options: {
            trustedConnection: trustedConnection,
            trustServerCertificate: true,
            encrypt: false
        },
        pool: { max: 10, min: 0, idleTimeoutMillis: 30000, acquireTimeoutMillis: 30000 },
        connectionTimeout: 30000,
        requestTimeout: 0
    };
};

let poolPromise = null;

const getPool = () => {
    if (!poolPromise) {
        const config = getSqlConfig();
        poolPromise = new sql.ConnectionPool(config)
            .connect()
            .then(pool => {
                console.log(`✅ Kết nối SQL Server thành công - Database: ${process.env.DB_NAME || 'SpendeeDB'}`);

                pool.on('error', err => {
                    console.error('❌ SQL Pool Error:', err.message);
                    poolPromise = null;
                });

                return pool;
            })
            .catch(err => {
                console.error('❌ Lỗi kết nối SQL Server:', err.message);
                console.error('   → Kiểm tra SQL Server đang chạy và cấu hình kết nối trong file .env');
                console.error('   → Nếu dùng Windows Auth, đảm bảo DB_TRUSTED_CONNECTION=true');
                console.error('   → Nếu dùng SQL Auth, đặt DB_USER và DB_PASSWORD trong .env');
                poolPromise = null;
                throw err;
            });
    }
    return poolPromise;
};

const execProc = async (procName, inputsFn) => {
    const pool = await getPool();
    const request = pool.request();
    inputsFn(request);
    return request.execute(procName);
};

module.exports = { sql, getPool, execProc };
