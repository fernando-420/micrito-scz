# Inicia MySQL (instalado con winget) usando los datos de C:\Users\Usuario\mysql-micrito\data
# Uso: powershell -File scripts\mysql-start.ps1
$bin  = "C:\Program Files\MySQL\MySQL Server 8.4"
$data = "$env:USERPROFILE\mysql-micrito\data"
if (Get-Process mysqld -ErrorAction SilentlyContinue) { Write-Host "MySQL ya está en ejecución"; exit 0 }
Start-Process -WindowStyle Hidden -FilePath "$bin\bin\mysqld.exe" -ArgumentList "--basedir=`"$bin`"", "--datadir=`"$data`"", "--bind-address=127.0.0.1", "--port=3306"
Start-Sleep -Seconds 8
& "$bin\bin\mysqladmin.exe" -u root ping
