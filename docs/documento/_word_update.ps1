$dir = "C:\Users\KNVA\Desktop\juego\docs\documento"
$docx = "$dir\Documento_Tecnico_Nadie_Vence_al_Martillo.docx"
$pdf = "$dir\Documento_Tecnico_Nadie_Vence_al_Martillo.pdf"
$w = New-Object -ComObject Word.Application
$w.Visible = $false
$w.DisplayAlerts = 0
try {
  $d = $w.Documents.Open($docx)
  $d.Fields.Update() | Out-Null
  foreach ($t in $d.TablesOfContents) { $t.Update() }
  foreach ($t in $d.TablesOfFigures) { $t.Update() }
  $d.Fields.Update() | Out-Null
  foreach ($t in $d.TablesOfContents) { $t.Update() }
  foreach ($t in $d.TablesOfFigures) { $t.Update() }
  $d.Repaginate()
  $total = $d.ComputeStatistics(2)
  $s = $null; $e = $null
  foreach ($p in $d.Paragraphs) {
    if ($p.OutlineLevel -eq 1) {
      $txt = $p.Range.Text.Trim()
      if ($txt -eq "1. Resumen" -and $s -eq $null) { $s = $p.Range.Information(3) }
      if ($txt -eq "15. Referencias" -and $e -eq $null) { $e = $p.Range.Information(3) }
    }
  }
  Write-Output "TOTAL=$total RESUMEN=$s REFERENCIAS=$e"
  $d.Save()
  $d.ExportAsFixedFormat($pdf, 17)
  $d.Close(0)
} finally { $w.Quit() }
