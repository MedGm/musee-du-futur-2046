<?php
// Mini runner : php tests/api/run.php  (sort en code 1 si un test échoue)
declare(strict_types=1);

$GLOBALS['failures'] = 0;
function check(string $name, bool $cond): void {
    echo ($cond ? "PASS " : "FAIL ") . $name . PHP_EOL;
    if (!$cond) $GLOBALS['failures']++;
}
function all(array $xs, callable $f): bool { foreach ($xs as $x) if (!$f($x)) return false; return true; }
function none(array $xs, callable $f): bool { foreach ($xs as $x) if ($f($x)) return false; return true; }

require_once __DIR__ . '/../../api/lib/content.php';

// --- content.php ---
$public = array_values(array_filter(load_content()['exhibits'], fn($e) => !$e['secret']));
check('find all (non secrètes)', count(find_exhibits(null, null)) === count($public));
check('find by room', all(find_exhibits(null, 'espace'), fn($e) => $e['room'] === 'espace'));
check('find by q case-insensitive', count(find_exhibits('CRISPR', null)) >= 1);
check('secret hidden from search', none(find_exhibits(null, null), fn($e) => $e['secret']));
check('secret room lists secrets', count(find_exhibits(null, 'secrete')) >= 1);
check('get unknown', get_exhibit('nope') === null);
check('get known', get_exhibit('crispr-2012')['year'] === 2012);

foreach (glob(__DIR__ . '/test_*.php') as $f) require $f;

echo PHP_EOL . ($GLOBALS['failures'] === 0 ? "OK" : $GLOBALS['failures'] . " échec(s)") . PHP_EOL;
exit($GLOBALS['failures'] === 0 ? 0 : 1);
