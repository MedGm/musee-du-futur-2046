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

// La donne ne doit pas trahir l'année : réelles ≤ 2023, fictions ≥ 2030, la date suffirait à gagner.
$fict = ['id' => 'vaccin-grippe-2031', 'title' => 'Le vaccin universel', 'year' => 2031, 'room' => 'sante', 'real' => false,
    'summary' => 'En 2031, un vaccin protège contre toutes les grippes.'];
$pub = bluff_public_card($fict);
check('deal card hides year and id', !isset($pub['year']) && !isset($pub['id']) && !str_contains(json_encode($pub), '2031'));
check('deal card keeps title and room', $pub['title'] === 'Le vaccin universel' && $pub['room'] === 'sante');
check('bluff fallback line hides year', !str_contains(bluff_line_fallback($fict, 'real'), '2031') && !str_contains(bluff_line_fallback($fict, 'future'), '2031'));
check('bluff AI prompt hides year', !str_contains(json_encode(bluff_line_messages($fict, 'real'), JSON_UNESCAPED_UNICODE), '2031'));

$withNote = ['title' => 'La convention de stage refusée', 'year' => 2040, 'room' => 'societe', 'real' => false,
    'summary' => 'Une demande de stage hors de la Terre est refusée.', 'note' => 'La Lune n\'a pas de numéro SIRET.'];
$bl = json_encode(bluff_line_messages($withNote, 'real'), JSON_UNESCAPED_UNICODE);
check('bluff prompt is Agent Banane', str_contains($bl, 'Agent Banane'));
check('bluff prompt hides note', !str_contains($bl, 'SIRET'));
check('targeted card is public', get_public_exhibit('crispr-2012')['room'] === 'sante');
check('targeted card rejects secret', get_public_exhibit(find_exhibits(null, 'secrete')[0]['id']) === null);
check('targeted card rejects unknown or malformed id', get_public_exhibit('inconnue') === null && get_public_exhibit([]) === null);
$dated = array_replace($fict, ['title' => 'Le vaccin universel en 2031']);
check('targeted title hides year', bluff_public_card($dated)['title'] === 'Le vaccin universel');
check('targeted croupier hides dates for either claim', all(['real', 'future'], fn($claim) =>
    !preg_match('/20\d\d/', bluff_line_fallback($dated, $claim))));
check('targeted prompt strips year in title and summary', !str_contains(bluff_line_messages($dated, 'real')[1]['content'], '2031'));
