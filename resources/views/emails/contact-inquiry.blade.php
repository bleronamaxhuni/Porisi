<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>New website inquiry</title>
</head>
<body>
    <h1>New website inquiry</h1>
    <p><strong>Name:</strong> {{ $inquiry['name'] }}</p>
    <p><strong>Email:</strong> {{ $inquiry['email'] }}</p>
    @if (! empty($inquiry['business']))
        <p><strong>Business:</strong> {{ $inquiry['business'] }}</p>
    @endif
    <p><strong>Interested in:</strong> {{ ucfirst($inquiry['interest']) }}</p>
    <p><strong>Message:</strong></p>
    <p style="white-space: pre-line">{{ $inquiry['message'] }}</p>
</body>
</html>
