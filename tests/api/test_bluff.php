<?php
declare(strict_types=1);
require_once __DIR__ . '/../../api/lib/bluff.php';

check('bluff rate base', abs(bluff_rate(0) - 1/3) < 1e-9);
check('bluff rate winning streak', bluff_rate(3) === 0.5 && bluff_rate(5) === 0.5);
check('bluff rate losing streak', bluff_rate(-3) === 0.25);
check('bluff rate small streak', abs(bluff_rate(2) - 1/3) < 1e-9);

$secret = 'test-secret';
$now = 1_000_000;
$tok = deal_sign(['id' => 'crispr-2012', 'bluff' => true, 'exp' => $now + 600], $secret);
$d = deal_verify($tok, $secret, $now);
check('deal verify ok', $d !== null && $d['id'] === 'crispr-2012' && $d['bluff'] === true);
check('deal wrong secret', deal_verify($tok, 'other', $now) === null);
$raw = base64_decode(strtr($tok, '-_', '+/'));
$flipped = rtrim(strtr(base64_encode(substr($raw, 0, -1) . chr(ord(substr($raw, -1)) ^ 1)), '+/', '-_'), '=');
check('deal tampered rejected', deal_verify($flipped, $secret, $now) === null);
check('deal expired', deal_verify($tok, $secret, $now + 601) === null);
check('deal garbage', deal_verify('nope', $secret, $now) === null);
check('deal does not leak bluff flag', !str_contains((string) base64_decode(strtr($tok, '-_', '+/')), 'bluff'));
check('deal two signs differ (random IV)', deal_sign(['id' => 'a', 'bluff' => true, 'exp' => $now + 1], $secret) !== deal_sign(['id' => 'a', 'bluff' => true, 'exp' => $now + 1], $secret));

check('claim real truthful', bluff_claim(true, false) === 'real');
check('claim real bluff', bluff_claim(true, true) === 'future');
check('claim future truthful', bluff_claim(false, false) === 'future');
check('claim future bluff', bluff_claim(false, true) === 'real');

check('bluff fallback line non vide', bluff_line_fallback(['title' => 'X', 'year' => 2030], 'real') !== '');
check('bluff explanation fallback mentions year', str_contains(bluff_explanation_fallback(['title' => 'X', 'year' => 2030, 'real' => false]), '2030'));
