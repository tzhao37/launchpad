const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

class GameServer {
    constructor(port = 3000) {
        this.port = port;
        this.server = null;
        this.startTime = new Date();
        this.requestCount = 0;
        this.errorCount = 0;
        
        // MIME types for serving different file types
        this.mimeTypes = {
            '.html': 'text/html',
            '.js': 'text/javascript',
            '.css': 'text/css',
            '.json': 'application/json',
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.gif': 'image/gif',
            '.svg': 'image/svg+xml',
            '.ico': 'image/x-icon',
            '.woff': 'font/woff',
            '.woff2': 'font/woff2',
            '.ttf': 'font/ttf',
            '.eot': 'application/vnd.ms-fontobject',
            '.otf': 'font/otf'
        };
    }
    
    start() {
        this.server = http.createServer((req, res) => {
            this.handleRequest(req, res);
        });
        
        this.server.listen(this.port, () => {
            this.logServerStart();
        });
        
        // Handle server errors
        this.server.on('error', (err) => {
            console.error('❌ Server error:', err.message);
            if (err.code === 'EADDRINUSE') {
                console.error(`💡 Port ${this.port} is already in use. Try: npm start -- --port 3001`);
            }
        });

        // Graceful shutdown with timeout
        this.setupShutdownHandlers();
    }
    
    handleRequest(req, res) {
        this.requestCount++;
        const startTime = Date.now();
        
        // Parse URL
        const parsedUrl = url.parse(req.url, true);
        const pathname = parsedUrl.pathname;
        
        // Log request
        console.log(`📥 [${new Date().toLocaleTimeString()}] ${req.method} ${pathname}`);
        
        // Set CORS headers for cross-origin requests
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        
        // Handle preflight requests
        if (req.method === 'OPTIONS') {
            res.writeHead(200);
            res.end();
            return;
        }
        
        // Handle special routes
        if (pathname === '/status') {
            this.sendStatusResponse(res);
            return;
        }
        
        // Get file path - DEFAULT TO INDEX.HTML for root
        let filePath = this.getFilePath(pathname);
        
        // Serve file
        this.serveFile(filePath, res, () => {
            const duration = Date.now() - startTime;
            console.log(`📤 [${new Date().toLocaleTimeString()}] ${pathname} - ${res.statusCode} (${duration}ms)`);
        });
    }
    
    getFilePath(pathname) {
        // Default to index.html for root - this is the main game menu!
        if (pathname === '/') {
            return './index.html';
        }
        
        // Otherwise, serve the requested file
        return '.' + pathname;
    }
    
    serveFile(filePath, res, callback) {
        // Check if file exists
        fs.access(filePath, fs.constants.F_OK, (err) => {
            if (err) {
                this.errorCount++;
                this.send404Response(res, filePath);
                callback();
                return;
            }
            
            // Get file stats
            fs.stat(filePath, (err, stats) => {
                if (err) {
                    this.errorCount++;
                    this.send500Response(res, err);
                    callback();
                    return;
                }
                
                // Check if it's a directory
                if (stats.isDirectory()) {
                    this.send404Response(res, filePath);
                    callback();
                    return;
                }
                
                // Determine content type
                const ext = path.extname(filePath).toLowerCase();
                const contentType = this.mimeTypes[ext] || 'application/octet-stream';
                
                // Read and serve file
                fs.readFile(filePath, (err, data) => {
                    if (err) {
                        this.errorCount++;
                        this.send500Response(res, err);
                        callback();
                        return;
                    }
                    
                    res.writeHead(200, {
                        'Content-Type': contentType,
                        'Content-Length': data.length,
                        'Cache-Control': 'public, max-age=3600' // Cache static files for 1 hour
                    });
                    res.end(data);
                    callback();
                });
            });
        });
    }
    
    send404Response(res, filePath) {
        const notFoundHtml = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>404 - Page Not Found</title>
            <style>
                body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background: #f4f4f4; }
                .container { max-width: 600px; margin: 0 auto; background: white; padding: 40px; border-radius: 10px; }
                h1 { color: #e74c3c; }
                a { color: #3498db; text-decoration: none; font-weight: bold; }
                a:hover { text-decoration: underline; }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>🎮 404 - Game Not Found</h1>
                <p>The game or file you're looking for doesn't exist.</p>
                <p><a href="/">🏠 Back to Game Menu</a></p>
                <p>File: ${filePath}</p>
            </div>
        </body>
        </html>`;
        
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end(notFoundHtml);
    }
    
    send500Response(res, error) {
        const errorHtml = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>500 - Server Error</title>
            <style>
                body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background: #f4f4f4; }
                .container { max-width: 600px; margin: 0 auto; background: white; padding: 40px; border-radius: 10px; }
                h1 { color: #e74c3c; }
                a { color: #3498db; text-decoration: none; font-weight: bold; }
                a:hover { text-decoration: underline; }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>⚠️ 500 - Server Error</h1>
                <p>Something went wrong on our end.</p>
                <p><a href="/">🏠 Back to Game Menu</a></p>
            </div>
        </body>
        </html>`;
        
        res.writeHead(500, { 'Content-Type': 'text/html' });
        res.end(errorHtml);
        console.error('Server error:', error.message);
    }
    
    sendStatusResponse(res) {
        const uptime = Date.now() - this.startTime.getTime();
        const uptimeFormatted = this.formatUptime(uptime);
        
        const status = {
            status: 'running',
            port: this.port,
            uptime: uptimeFormatted,
            requests: this.requestCount,
            errors: this.errorCount,
            timestamp: new Date().toISOString()
        };
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(status, null, 2));
    }
    
    formatUptime(ms) {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        
        if (hours > 0) return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
        if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
        return `${seconds}s`;
    }
    
    setupShutdownHandlers() {
        let shutdownInProgress = false;
        
        const shutdown = (signal) => {
            if (shutdownInProgress) {
                console.log('\n⚡ Force quit...');
                process.exit(1);
                return;
            }
            
            shutdownInProgress = true;
            console.log(`\n🛑 Received ${signal}. Shutting down server...`);
            
            // Set a timeout to force shutdown if graceful shutdown fails
            const forceShutdownTimer = setTimeout(() => {
                console.log('⚠️  Graceful shutdown timed out. Forcing exit...');
                process.exit(1);
            }, 5000); // 5 second timeout
            
            // Attempt graceful shutdown
            if (this.server) {
                this.server.close((err) => {
                    clearTimeout(forceShutdownTimer);
                    if (err) {
                        console.error('❌ Error during shutdown:', err.message);
                        process.exit(1);
                    } else {
                        console.log('✅ Server stopped gracefully');
                        process.exit(0);
                    }
                });
                
                // Destroy all connections after a short delay
                setTimeout(() => {
                    if (this.server && this.server.listening) {
                        console.log('🔌 Closing remaining connections...');
                        this.server.closeAllConnections?.(); // Node.js 18.2.0+
                    }
                }, 1000);
            } else {
                clearTimeout(forceShutdownTimer);
                console.log('✅ Server was not running');
                process.exit(0);
            }
        };
        
        // Handle different shutdown signals
        process.on('SIGINT', () => shutdown('SIGINT'));   // Ctrl+C
        process.on('SIGTERM', () => shutdown('SIGTERM')); // Termination request
        process.on('SIGHUP', () => shutdown('SIGHUP'));   // Terminal closed
        
        // Handle uncaught exceptions
        process.on('uncaughtException', (err) => {
            console.error('❌ Uncaught Exception:', err.message);
            console.error(err.stack);
            shutdown('UNCAUGHT_EXCEPTION');
        });
        
        // Handle unhandled promise rejections
        process.on('unhandledRejection', (reason, promise) => {
            console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
            shutdown('UNHANDLED_REJECTION');
        });
    }

    logServerStart() {
        console.log('🚀 =====================================');
        console.log('🎮 Tanner\'s Game Collection Server');
        console.log('🚀 =====================================');
        console.log(`✅ Server started successfully!`);
        console.log(`🌐 Main Menu: http://localhost:${this.port}`);
        console.log(`📊 Server Status: http://localhost:${this.port}/status`);
        console.log(`📁 Serving files from: ${process.cwd()}`);
        console.log('');
        console.log('🎮 Game Categories Available:');
        console.log('   🎯 Action Games (FPS, Shooters)');
        console.log('   🏃 Parkour & Movement');
        console.log('   🏰 Strategy & Tower Defense');
        console.log('   🎮 Arcade & Classic Games');
        console.log('   🎨 Creative Tools');
        console.log('   💬 Communication Apps');
        console.log('');
        console.log('⏹️  Press Ctrl+C to stop the server');
        console.log('=====================================');
    }
}

// Create and start server
const port = process.argv[2] ? parseInt(process.argv[2]) : 3000;
const gameServer = new GameServer(port);
gameServer.start(); 