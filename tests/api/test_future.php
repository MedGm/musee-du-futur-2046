<?php
declare(strict_types=1);
require_once __DIR__ . '/../../api/lib/future.php';

$ok = parse_front_page('{"headline":"La Lune habitée","subhead":"s","body":"b","quote":"q"}');
check('parse valid json', $ok !== null && $ok['headline'] === 'La Lune habitée' && $ok['body'] === 'b');
check('parse fenced json', parse_front_page("```json\n{\"headline\":\"H\",\"body\":\"B\"}\n```")['headline'] === 'H');
check('parse missing body', parse_front_page('{"headline":"H"}') === null);
check('parse not json', parse_front_page('Voici votre journal !') === null);
check('parse strips tags', parse_front_page('{"headline":"<b>H</b>","body":"<script>x</script>B"}')['headline'] === 'H');
check('parse defaults subhead/quote', parse_front_page('{"headline":"H","body":"B"}')['subhead'] === '');
$ex = [['title' => 'Artemis Village', 'year' => 2041], ['title' => 'CRISPR', 'year' => 2012]];
$fb = future_fallback($ex, 'Paire');
check('fallback has headline and body', $fb['headline'] !== '' && $fb['body'] !== '');
check('fallback mentions titles', str_contains($fb['body'], 'Artemis Village') && str_contains($fb['body'], 'CRISPR'));
check('fallback mentions combo', str_contains($fb['subhead'] . $fb['body'], 'Paire'));
