$ErrorActionPreference = 'Stop'
$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$body = '{"email":"admin@marketplace.com","password":"admin123"}'
Write-Output "Logging in..."
$r = Invoke-WebRequest -Uri 'http://localhost:3000/api/auth/login' -Method Post -ContentType 'application/json' -Body $body -WebSession $s -UseBasicParsing -ErrorAction Stop
Write-Output "Login status: $($r.StatusCode)"
$r.Content | Out-File -FilePath login.json -Encoding utf8

Write-Output "Fetching products..."
$p = Invoke-RestMethod -Uri 'http://localhost:3000/api/seller/products' -WebSession $s -UseBasicParsing
$p | ConvertTo-Json -Depth 5 | Out-File products.json -Encoding utf8
Write-Output "Products saved to products.json"

Write-Output "Creating customer..."
$customerBody = '{"full_name":"Smoke Test Customer","email":"smoketest@example.com","phone":"999999999"}'
$cr = Invoke-WebRequest -Uri 'http://localhost:3000/api/seller/customers' -Method Post -ContentType 'application/json' -Body $customerBody -WebSession $s -UseBasicParsing
Write-Output "Create customer status: $($cr.StatusCode)"
$cr.Content | Out-File customer.json -Encoding utf8

$data = Get-Content products.json -Raw | ConvertFrom-Json
if ($data -is [System.Array] -and $data.Length -gt 0) {
  $prod = $data[0]
  $productId = $prod.id
  $unit_price = [double]($prod.price)
  $items = @(@{ product_id = $productId; quantity = 1; unit_price = $unit_price; total_price = $unit_price })
  $custId = (Get-Content customer.json -Raw | ConvertFrom-Json).id
  $orderObj = @{ customer_id = $custId; items = $items; total_amount = $unit_price; discount_amount = 0; payment_method = 'cash' }
  $orderBody = $orderObj | ConvertTo-Json -Depth 5
  Write-Output "Creating order with product $productId and customer $custId"
  $or = Invoke-WebRequest -Uri 'http://localhost:3000/api/seller/orders' -Method Post -ContentType 'application/json' -Body $orderBody -WebSession $s -UseBasicParsing -ErrorAction Stop
  Write-Output "Create order status: $($or.StatusCode)"
  $or.Content | Out-File order.json -Encoding utf8
} else {
  Write-Output "No products found; cannot create order."
}

Write-Output "--- login.json ---"
Get-Content login.json -Raw
Write-Output "--- products.json ---"
Get-Content products.json -Raw
Write-Output "--- customer.json ---"
Get-Content customer.json -Raw
if (Test-Path order.json) { Write-Output "--- order.json ---"; Get-Content order.json -Raw }
