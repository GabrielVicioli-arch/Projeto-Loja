# Script para matar processo na porta 3000
$port = 3000
$process = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique

if ($process) {
    Write-Host "Processo encontrado na porta $port : PID $process"
    Stop-Process -Id $process -Force
    Write-Host "Processo $process encerrado com sucesso!"
} else {
    Write-Host "Nenhum processo encontrado na porta $port"
}













