const fs = require('fs');

const ps = `
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead('C:/Users/zalaa/.gemini/antigravity/brain/6d53fdbb-bb99-4a30-a575-2143c8ab9cdb/.user_uploaded/media_1792825192395_d05b5377.docx')
$entry = $zip.GetEntry('word/document.xml')
$stream = $entry.Open()
$reader = New-Object System.IO.StreamReader($stream)
$docXml = $reader.ReadToEnd()
$reader.Close(); $stream.Close(); $zip.Dispose()

[xml]$xDoc = $docXml
$ns = @{ w = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main' }

# Extract all elements in body order (p and tbl)
$bodyNodes = Select-Xml -Xml $xDoc -XPath '//w:body/*' -Namespace $ns
Write-Output "Body child elements count: $($bodyNodes.Count)"

$docElements = @()
foreach ($item in $bodyNodes) {
    $node = $item.Node
    if ($node.LocalName -eq 'p') {
        $text = (Select-Xml -Xml $node -XPath './/w:t' -Namespace $ns | ForEach-Object { $_.Node.InnerText }) -join ''
        if ($text.Trim().Length -gt 0) {
            $isBold = (Select-Xml -Xml $node -XPath './/w:rPr/w:b' -Namespace $ns) -ne $null
            $sz = (Select-Xml -Xml $node -XPath './/w:rPr/w:sz' -Namespace $ns | Select-Object -First 1)
            $szVal = if ($sz) { [int]$sz.Node.GetAttribute('w:val') } else { 24 }
            $hasDrawing = (Select-Xml -Xml $node -XPath './/w:drawing' -Namespace $ns) -ne $null

            $docElements += @{
                Type = 'p'
                Text = $text
                Bold = $isBold
                Size = $szVal
                HasDrawing = $hasDrawing
            }
        }
    } elseif ($node.LocalName -eq 'tbl') {
        $rows = Select-Xml -Xml $node -XPath './/w:tr' -Namespace $ns
        $tRows = @()
        foreach ($r in $rows) {
            $cells = Select-Xml -Xml $r.Node -XPath './/w:tc' -Namespace $ns
            $cellTexts = @()
            foreach ($c in $cells) {
                $t = (Select-Xml -Xml $c.Node -XPath './/w:t' -Namespace $ns | ForEach-Object { $_.Node.InnerText }) -join ''
                $cellTexts += $t.Trim()
            }
            $tRows += ,$cellTexts
        }
        $docElements += @{
            Type = 'tbl'
            Rows = $tRows
        }
    }
}

$docElements | ConvertTo-Json -Depth 6 | Out-File -FilePath 'C:/Users/zalaa/Desktop/minor1/report_assets/document_elements.json' -Encoding utf8
Write-Output "Saved document_elements.json with $($docElements.Count) items"
`;

fs.writeFileSync('C:/Users/zalaa/Desktop/minor1/scripts/dump_elements.ps1', ps);
console.log('Saved dump_elements.ps1');
