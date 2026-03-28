(function () {
  'use strict';

  const BUTTON_CLASS = 'chiikawa-reminder-btn';
  const PROCESSED_ATTR = 'data-chiikawa-processed';

  /**
   * .message-action の親 .message-cb からメッセージ本文テキストを取得する。
   * 返信ヘッダー (.message-reply) は除外する。
   */
  function getMessageText(messageAction) {
    const msgCb = messageAction.closest('.message-cb');
    if (!msgCb) return null;

    const replacedCharset = msgCb.querySelector('.message-body .replaced-charset');
    if (!replacedCharset) return null;

    const clone = replacedCharset.cloneNode(true);

    // 返信ヘッダー部分を除外
    const replyEl = clone.querySelector('.message-reply');
    if (replyEl) replyEl.remove();

    const text = clone.textContent.trim().replace(/\s+/g, ' ');
    return text || null;
  }

  /**
   * .message-action にリマインダーボタンを追加する。
   */
  function addReminderButton(messageAction) {
    // 既に追加済みの場合はスキップ
    if (messageAction.hasAttribute(PROCESSED_ATTR)) return;
    messageAction.setAttribute(PROCESSED_ATTR, '1');

    const messageText = getMessageText(messageAction);
    if (!messageText) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = [
      BUTTON_CLASS,
      'mat-mdc-tooltip-trigger',
      'mdc-icon-button',
      'mat-mdc-icon-button',
      'mat-unthemed',
      'mat-mdc-button-base',
    ].join(' ');
    button.title = 'ちぃかわりまいんだぁに追加';
    // Angular Material が付与するインラインスタイル＋CSS変数、および
    // Angular ビューエンカプスレーション属性 (_ngcontent-*) でのみ適用される
    // background / box-shadow をインラインで直接付与して既存ボタンと統一する
    button.style.cssText =
      'display: inline-flex; justify-content: center; align-items: center;' +
      ' --mdc-icon-button-state-layer-size: 30px; --mdc-icon-button-icon-size: 18px;' +
      ' background: rgb(255, 255, 255);' +
      ' box-shadow: rgba(0,0,0,0.2) 0px 2px 1px -1px, rgba(0,0,0,0.14) 0px 1px 1px 0px, rgba(0,0,0,0.12) 0px 1px 3px 0px;' +
      ' transition: transform 0.1s;' +
      ' transform: scale(1);';
    // ripple / focus インジケーター用 span も再現して DOM 構造を統一する
    button.innerHTML =
      '<span class="mat-mdc-button-persistent-ripple mdc-icon-button__ripple"></span>' +
      '<mat-icon class="mat-icon notranslate material-icons mat-ligature-font mat-icon-no-color"' +
      ' role="img" aria-hidden="true"' +
      ' style="font-size:18px;width:18px;height:18px;min-width:18px;min-height:18px;line-height:18px;">' +
      'alarm_add</mat-icon>' +
      '<span class="mat-mdc-focus-indicator"></span>' +
      '<span class="mat-mdc-button-touch-target" style="width:30px;height:30px;"></span>';

    button.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();

      // タイトルは最大 200 文字に制限
      const title = messageText.substring(0, 200);
      const url =
        'chiikawa-reminder://reminder/create?title=' +
        encodeURIComponent(title);

      // 非表示アンカーを使ってカスタムプロトコルを起動
      const a = document.createElement('a');
      a.href = url;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });

    messageAction.appendChild(button);
  }

  /** ページ内の全 .message-action を走査してボタンを追加する */
  function scanAndAddButtons() {
    document.querySelectorAll('.message-action').forEach(addReminderButton);
  }

  // Angular のレンダリングが完了してから初回スキャン
  setTimeout(scanAndAddButtons, 1000);

  // ルーム切り替え (ハッシュ変更) 時に再スキャン
  window.addEventListener('hashchange', function () {
    setTimeout(scanAndAddButtons, 600);
  });

  // 動的に追加されるメッセージを監視
  const observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      mutation.addedNodes.forEach(function (node) {
        if (node.nodeType !== Node.ELEMENT_NODE) return;

        if (
          node.classList &&
          node.classList.contains('message-action')
        ) {
          addReminderButton(node);
        } else if (node.querySelectorAll) {
          node.querySelectorAll('.message-action').forEach(addReminderButton);
        }
      });
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });
})();
