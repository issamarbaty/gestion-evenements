@echo off
cd /d "%~dp0"
set PHP_CLI_SERVER_WORKERS=
C:\xampp\php\php.exe artisan config:clear
if errorlevel 1 exit /b 1
C:\xampp\php\php.exe artisan evently:check-db
if errorlevel 1 exit /b 1
C:\xampp\php\php.exe -S 127.0.0.1:8000 -t public vendor\laravel\framework\src\Illuminate\Foundation\resources\server.php
