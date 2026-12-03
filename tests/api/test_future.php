<?php
declare(strict_types=1);
require_once __DIR__ . '/../../api/lib/future.php';

$ok = parse_front_page('{"headline":"La Lune habitée","subhead":"s","body":"b","quote":"q"}');
check('parse valid json', $ok !== null && $ok['headline'] === 'La Lune habitée' && $ok['body'] === 'b');
check('parse fenced json', parse_front_page("```json\n{\"headline\":\"H\",\"body\":\"B\"}\n```")['headline'] === 'H');
check('parse missing body', parse_front_page('{"headline":"H"}') === null);
check('parse not json', parse_front_page('Voici votre journal !') === null);
check('parse rejects unexpected field types', parse_front_page('{"headline":"H","body":["B"]}') === null);
check('parse rejects empty text after cleaning', parse_front_page('{"headline":"<i></i>","body":"B"}') === null);
check('parse strips tags', parse_front_page('{"headline":"<b>H</b>","body":"<script>x</script>B"}')['headline'] === 'H');
check('parse defaults subhead/quote', parse_front_page('{"headline":"H","body":"B"}')['subhead'] === '');
$ex = [['title' => 'Artemis Village', 'year' => 2041], ['title' => 'CRISPR', 'year' => 2012]];
$fb = future_fallback($ex, 'Paire');
check('fallback has headline and body', $fb['headline'] !== '' && $fb['body'] !== '');
check('fallback mentions titles', str_contains($fb['body'], 'Artemis Village') && str_contains($fb['body'], 'CRISPR'));
check('fallback mentions combo', str_contains($fb['subhead'] . $fb['body'], 'Paire'));

$visitIds = ['ondes-gravitationnelles-2015', 'ingenuity-2021', 'base-lunaire-2041'];
$visit = future_visit_exhibits($visitIds);
check('visit keeps the selected order', array_column($visit, 'id') === $visitIds);
$publicIds = array_column(find_exhibits(null, null), 'id');
check('visit allows five exhibits', count(future_visit_exhibits(array_slice($publicIds, 0, 5))) === 5);
$invalidSelections = [
    null, 'crispr-2012', [], [null], ['id' => 'crispr-2012'], ['inconnue'], ['crispr-2012', 'crispr-2012'],
    [find_exhibits(null, 'secrete')[0]['id']], array_slice($publicIds, 0, 6),
];
check('visit rejects malformed, private, duplicate, empty or oversized selections', all($invalidSelections, fn($ids) => future_visit_exhibits($ids) === null));
$visitPage = future_fallback($visit, null);
check('visit fallback covers every selected exhibit', all($visit, fn($item) => str_contains($visitPage['body'], $item['title'])));
check('visit fallback labels fact and fiction', str_contains($visitPage['body'], 'Fait historique · 2021') && str_contains($visitPage['body'], 'Fiction du musée · 2041'));
$one = future_visit_exhibits(['crispr-2012']);
check('visit fallback supports a single exhibit', future_fallback($one, null)['headline'] === $one[0]['title']);
$visitPrompt = future_messages($visit, null);
check('visit prompt distinguishes historical facts and fiction', str_contains($visitPrompt[0]['content'], 'faits historiques') && str_contains($visitPrompt[1]['content'], '2041, imaginé'));
check('visit prompt omits casino rules', !str_contains($visitPrompt[1]['content'], 'Casino'));
check('casino prompt still includes hand', str_contains(future_messages($visit, 'Brelan')[1]['content'], 'Brelan'));
