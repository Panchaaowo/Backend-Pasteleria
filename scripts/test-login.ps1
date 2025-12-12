# Test Login Scenarios

## Test 1: Client login with EMAIL
Write-Host 'Testing client login with email...'
$body1 = @{identifier='maria@gmail.com'; password='cliente123'} | ConvertTo-Json
try {
  $response1 = Invoke-RestMethod -Uri 'http://localhost:3006/api/v1/auth/login' -Method POST -Body $body1 -ContentType 'application/json'
  Write-Host 'SUCCESS! Client can login with email'
  Write-Host ('Token: ' + $response1.access_token.Substring(0,30) + '...')
} catch {
  Write-Host ('FAILED: ' + $_.Exception.Message)
}

## Test 2: Admin login with RUT
Write-Host ''
Write-Host 'Testing admin login with RUT...'
$body2 = @{identifier='1-9'; password='admin123'} | ConvertTo-Json
try {
  $response2 = Invoke-RestMethod -Uri 'http://localhost:3006/api/v1/auth/login' -Method POST -Body $body2 -ContentType 'application/json'
  Write-Host 'SUCCESS! Admin can login with RUT'
  Write-Host ('Token: ' + $response2.access_token.Substring(0,30) + '...')
} catch {
  Write-Host ('FAILED: ' + $_.Exception.Message)
}
