<?php

/**
 * Runs the Sameness platform's own SystemBlockNormalizer over the shared
 * fixtures and prints the result as JSON, so the TypeScript port can be diffed
 * against the reference implementation rather than against hand-written
 * expectations.
 *
 * The platform normalizer uses shared taxonomy helpers and application config,
 * so the local platform checkout is bootstrapped before the class is resolved.
 *
 * Usage:
 *   php php-normalize.php /path/to/sameness-saas
 */

declare(strict_types=1);

$root = $argv[1] ?? null;

if ($root === null) {
    fwrite(STDERR, "usage: php php-normalize.php <path-to-sameness-saas>\n");
    exit(2);
}

$root = rtrim($root, '/');
$normalizerPath = $root.'/app/Services/Export/SystemBlockNormalizer.php';
$autoloadPath = $root.'/vendor/autoload.php';
$bootstrapPath = $root.'/bootstrap/app.php';

foreach ([$normalizerPath, $autoloadPath, $bootstrapPath] as $requiredPath) {
    if (is_file($requiredPath)) {
        continue;
    }

    fwrite(STDERR, "not found: {$requiredPath}\n");
    exit(3);
}

require $autoloadPath;
$app = require $bootstrapPath;
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$fixtures = json_decode(
    (string) file_get_contents(__DIR__.'/fixtures/blocks.json'),
    true,
    512,
    JSON_THROW_ON_ERROR,
);

$normalizer = $app->make(App\Services\Export\SystemBlockNormalizer::class);
$out = [];

foreach ($fixtures as $blockType => $payload) {
    $out[$blockType] = $normalizer->normalize([
        'id' => 'b1',
        'block_type' => $blockType,
        'page' => 'Test Page',
        'provenance' => 'user_input',
        'payload' => $payload,
    ]);
}

echo json_encode($out, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRESERVE_ZERO_FRACTION);
