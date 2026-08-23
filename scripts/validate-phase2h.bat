@echo off
echo === Phase 2H Content Migration Validation ===
echo.

echo [1] Checking frontend build...
cd frontend
call npm run build >nul 2>&1
if exist "dist\assets\kanapis-configurator.js" (
    echo [PASS] Frontend CE bundle exists
) else (
    echo [FAIL] Frontend CE bundle missing
)
cd ..

echo.
echo [2] Checking website build...
cd website
call npm run build >nul 2>&1
if exist "dist\assets\kanapis-configurator.js" (
    echo [PASS] Website CE bundle copied
) else (
    echo [FAIL] Website CE bundle missing
)

echo.
echo [3] Counting built pages...
set count=0
for %%f in (dist\**\index.html) do set /a count+=1
echo [INFO] Total pages built: %count%

echo.
echo [4] Checking staticwebapp.config.json...
if exist "staticwebapp.config.json" (
    echo [PASS] staticwebapp.config.json exists
) else (
    echo [FAIL] staticwebapp.config.json missing
)

echo.
echo [5] Checking redirects.yaml...
if exist "redirects.yaml" (
    echo [PASS] redirects.yaml exists
) else (
    echo [FAIL] redirects.yaml missing
)

echo.
echo [6] Checking for Wix dependencies in website/src...
findstr /s /i "wix\|velo" src\ >nul 2>&1
if %errorlevel% neq 0 (
    echo [PASS] No Wix/Velo dependencies found
) else (
    echo [FAIL] Wix/Velo dependencies found
)

echo.
echo [7] Checking Phase 1 isolation...
cd ..\frontend
findstr /s /i "wix" src\core\ src\viewer\ src\api\ src\url\ >nul 2>&1
if %errorlevel% neq 0 (
    echo [FAIL] Wix imports found in Phase 1 core
) else (
    echo [PASS] Phase 1 core is isolated
)
cd ..\website

echo.
echo [8] Checking for secrets...
findstr /s /i "AKIA\|SECRET\|PASSWORD\|TOKEN" . --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=__pycache__ >nul 2>&1
if %errorlevel% neq 0 (
    echo [PASS] No secrets found
) else (
    echo [FAIL] Potential secrets found
)

echo.
echo === Validation Complete ===
pause
