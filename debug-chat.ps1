try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/chat" -Method Post -ContentType "application/json" -Body '{"question":"test","documentText":"test document content"}' -ErrorAction Stop
    Write-Output "Success:"
    Write-Output $response
} catch {
    Write-Output "Error Caught:"
    Write-Output $_.Exception.Message
    if ($_.Exception.Response) {
        Write-Output "Status Code: $($_.Exception.Response.StatusCode.value__)"
        $stream = $_.Exception.Response.GetResponseStream()
        if ($stream) {
            $reader = New-Object System.IO.StreamReader($stream)
            $body = $reader.ReadToEnd()
            $body | Out-File -FilePath "debug-output.txt" -Encoding UTF8
            Write-Output "Response Body saved to debug-output.txt"
        }
    }
}
