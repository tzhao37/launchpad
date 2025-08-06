@echo off
echo Starting Pickup Line Generator Server...
echo Server will be available at: http://localhost:5001
echo Press Ctrl+C to stop the server
echo.
python -m http.server 5001
pause 