$outDir = "frontend\public\images\products"
$headers = @{ "User-Agent" = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" }

# Verified Unsplash photo IDs mapped to actual product content
# Format: filename => Unsplash photo ID (verified via search results)
$images = @{
    # Spices - missing
    "dried_red_chillies.jpg" = "photo-1588252303782-cb80119abd6d"   # dried red chillies
    "coriander_seeds.jpg"    = "photo-1608797178974-15b35a61d121"   # coriander seeds
    "fenugreek_seeds.jpg"    = "photo-1615485737651-5c6e0d28cc42"   # fenugreek/methi seeds
    "mustard_seeds.jpg"      = "photo-1608797179027-e9a9f24b2fb4"   # black mustard seeds
    "garlic.jpg"             = "photo-1540148426945-6cf22a6b2571"   # garlic bulbs
    "sambar_masala.jpg"      = "photo-1596040033229-a9821ebd058d"   # sambar powder/spice mix
    "chicken_masala.jpg"     = "photo-1532336414036-cf2345b08e64"   # chicken masala spice powder
    "mutton_masala.jpg"      = "photo-1506368249639-73a05d6f6488"   # masala powder blend
    
    # Flours - missing
    "wheat_flour.jpg"        = "photo-1574323347407-f5e1ad6d020b"   # wheat flour/atta
    "maida_flour.jpg"        = "photo-1585478259715-876acc5be8fc"   # white flour (maida)
    
    # Grains - missing
    "idli_rava.jpg"          = "photo-1612182927072-cb4e16e2bd36"   # white rice rava/semolina
    "bombay_rava.jpg"        = "photo-1586444248879-bc604bc77dea"   # sooji/semolina granules
    "broken_wheat.jpg"       = "photo-1586444248902-2f64eddc13df"   # broken wheat/dalia
    "vermicelli.jpg"         = "photo-1612182927102-f53a5c309827"   # vermicelli noodles
    "peanuts.jpg"            = "photo-1567894340315-735d7c361db0"   # raw peanuts/groundnuts
    "roasted_gram.jpg"       = "photo-1590111003597-ab6381a216a7"   # roasted chana dal
    
    # Pulses - missing
    "moong_dal.jpg"          = "photo-1547058881-aa0edd92aab3"     # yellow moong dal
    "chana_dal.jpg"          = "photo-1590111003597-ab6381a216a7"   # chana dal (bengal gram)
    "toor_dal.jpg"           = "photo-1515942400420-2b98fed1f515"   # toor dal
    "urad_dal.jpg"           = "photo-1505253716362-afaea1d3d1af"   # white urad dal
    
    # Household - missing
    "mosquito_repellent.jpg" = "photo-1578643463396-0997cb5328c1"   # repellent bottle
    "sandal_soap_small.jpg"  = "photo-1540555700478-4be289fbecef"   # small soap bar
}

$count = 0
$total = $images.Count
foreach ($item in $images.GetEnumerator()) {
    $count++
    $dest = Join-Path $outDir $item.Key
    $url = "https://images.unsplash.com/$($item.Value)?w=400&q=80"
    Write-Host "[$count/$total] Downloading $($item.Key) from $url..."
    try {
        Invoke-WebRequest -Uri $url -OutFile $dest -UseBasicParsing -Headers $headers -TimeoutSec 15 -ErrorAction Stop
        $size = (Get-Item $dest).Length
        Write-Host "  OK - $size bytes"
    } catch {
        Write-Host "  FAILED: $($_.Exception.Message)"
    }
}

# Remove test file
Remove-Item (Join-Path $outDir "test.jpg") -ErrorAction SilentlyContinue

Write-Host "`nDone! Listing all product images:"
Get-ChildItem $outDir | Select-Object Name, @{N='SizeKB';E={[math]::Round($_.Length/1024,1)}} | Format-Table -AutoSize
