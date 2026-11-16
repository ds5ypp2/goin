<?php
// /goin/api/* 요청을 NAS 의 goin 서버(Express)로 그대로 넘겨주는 중계 파일 (KANU 의 proxy.php 와 같은 방식)
// - .htaccess 가 /goin/api/... 요청을 이 파일로 보내 줌
// - 브라우저 → 웹 서버(이 파일) → goin 서버 순서라, 브라우저 입장에서는 같은 사이트 → CORS 문제 없음, 로그인 쿠키도 그대로 오감
// - goin 은 파일 업로드가 없어서 KANU 의 multipart(첨부 파일) 처리 부분은 뺐음

// ★ goin 서버 주소 — NAS 에서 goin 서버를 켠 포트와 맞출 것 (server/.env 의 PORT, 기본 4000)
$TARGET = 'http://zoomedia.synology.me:4000';

$base = rtrim(dirname($_SERVER['SCRIPT_NAME']), '/');          // '/goin'
$path = substr($_SERVER['REQUEST_URI'], strlen($base));          // '/api/coins?x=1'
if (!preg_match('#^/api/#', $path)) {
    http_response_code(404);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$contentType = isset($_SERVER['CONTENT_TYPE']) ? $_SERVER['CONTENT_TYPE'] : '';
$body = file_get_contents('php://input');                        // JSON 본문 (로그인·질문 등)

// goin 서버로 보낼 헤더 (로그인 쿠키 포함)
$headers = array('Expect:', 'X-Forwarded-For: ' . $_SERVER['REMOTE_ADDR']);
if ($contentType !== '') $headers[] = "Content-Type: $contentType";
if (!empty($_SERVER['HTTP_COOKIE'])) $headers[] = 'Cookie: ' . $_SERVER['HTTP_COOKIE'];
if (!empty($_SERVER['HTTP_ACCEPT'])) $headers[] = 'Accept: ' . $_SERVER['HTTP_ACCEPT'];
if (!empty($_SERVER['HTTP_USER_AGENT'])) $headers[] = 'User-Agent: ' . $_SERVER['HTTP_USER_AGENT'];

// goin 서버 응답 헤더 중 브라우저에 돌려줄 것만 (Set-Cookie = 로그인 쿠키)
$passHeaders = array('content-type', 'set-cookie', 'location', 'cache-control', 'last-modified');
$resHeaders = array();
$ch = curl_init($TARGET . $path);
curl_setopt_array($ch, array(
    CURLOPT_CUSTOMREQUEST => $method,
    CURLOPT_HTTPHEADER => $headers,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_TIMEOUT => 90,                                       // AI 답변은 길면 수십 초 → 넉넉하게
    CURLOPT_HEADERFUNCTION => function ($ch, $line) use (&$resHeaders, $passHeaders) {
        if (stripos($line, 'HTTP/') === 0) $resHeaders = array();   // 100 Continue 등은 버림
        $pos = strpos($line, ':');
        if ($pos !== false && in_array(strtolower(trim(substr($line, 0, $pos))), $passHeaders)) {
            $resHeaders[] = trim($line);
        }
        return strlen($line);
    },
));
if ($method !== 'GET' && $body !== '') curl_setopt($ch, CURLOPT_POSTFIELDS, $body);

$res = curl_exec($ch);
if ($res === false) {
    http_response_code(502);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(array('message' => 'goin 서버에 연결할 수 없습니다. (' . curl_error($ch) . ')'), JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(curl_getinfo($ch, CURLINFO_HTTP_CODE));
foreach ($resHeaders as $h) header($h, false);
echo $res;
