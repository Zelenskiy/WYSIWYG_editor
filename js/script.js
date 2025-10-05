const copyHtml = document.querySelector('#copy-html-btn')
const popup = document.querySelector('.popup')

const editor = tinymce.init({
        
  selector: "#my-editor",
  plugins: 'anchor autolink charmap codesample emoticons image link lists media searchreplace table visualblocks wordcount code',
  toolbar: 'undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | link image media table | align lineheight | numlist bullist indent outdent | emoticons charmap | removeformat',
  height : "700",
  tinycomments_mode: 'embedded',
    tinycomments_author: 'Author name',
    mergetags_list: [
      { value: 'First.Name', title: 'First Name' },
      { value: 'Email', title: 'Email' },
    ],
    ai_request: (request, respondWith) => respondWith.string(() => Promise.reject('See docs to implement AI Assistant')),
    uploadcare_public_key: 'gv91yno8zj5kdm5vd04fm2epweai07lt9jh9d6r36p9i2921',

});

function copyCode() {
    // Створюємо події клавіші Alt+F9
    var altF9Event = new KeyboardEvent('keydown', {
      key: 'F9',
      code: 'F9',
      altKey: true,
      bubbles: true,
      cancelable: true,
  });

  // Створюємо події клавіші Right
  var rightEvent = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      code: 'ArrowRight',
      bubbles: true,
      cancelable: true,
  });

  // Створюємо події клавіші Down
  var downEvent = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      code: 'ArrowDown',
      bubbles: true,
      cancelable: true,
  });

  // Створюємо події клавіші Enter
  var enterEvent = new KeyboardEvent('keydown', {
      key: 'Enter',
      code: 'Enter',
      bubbles: true,
      cancelable: true,
  });

  // Створюємо події клавіші Alt+A
  var altAEvent = new KeyboardEvent('keydown', {
      key: 'A',
      code: 'KeyA',
      altKey: true,
      bubbles: true,
      cancelable: true,
  });

  // Створюємо події клавіші Ctrl+C
  var ctrlCEvent = new KeyboardEvent('keydown', {
      key: 'C',
      code: 'KeyC',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
  });

  // Створюємо події клавіші Esc
  var escEvent = new KeyboardEvent('keydown', {
      key: 'Escape',
      code: 'Escape',
      bubbles: true,
      cancelable: true,
  });

  // Отримуємо елемент, до якого хочемо спрямувати події
  var targetElement = document.body;

  // Викликаємо події на цьому елементі
  targetElement.dispatchEvent(altF9Event);
  targetElement.dispatchEvent(rightEvent);
  targetElement.dispatchEvent(rightEvent);
  targetElement.dispatchEvent(rightEvent);
  targetElement.dispatchEvent(rightEvent);
  targetElement.dispatchEvent(rightEvent);
  targetElement.dispatchEvent(downEvent);
  targetElement.dispatchEvent(enterEvent);
  targetElement.dispatchEvent(altAEvent);
  targetElement.dispatchEvent(ctrlCEvent);
  targetElement.dispatchEvent(escEvent);
}

const area = document.querySelector('#my-editor');
const toxNotification = document.querySelector('.tox-notification');

copyHtml.addEventListener('click', () => {

  const toxNotification = document.querySelector('.tox-notification');
  if (toxNotification)
    toxNotification.style.display = 'none';
  var editor = tinymce.get('my-editor');

  editor.focus();
  const contentDocument = editor.contentDocument;
  const htmlContent = contentDocument.querySelector('body').innerHTML;
  console.log(htmlContent);
  var textareaToHtml = document.querySelector('#for-clipboard');
  textareaToHtml.value = htmlContent;
  textareaToHtml.select();
  document.execCommand('copy');
  popup.style.display = "flex";
  setTimeout(hidePopup, 2000);

})

function hidePopup() {
  popup.style.display = "none";
}

//отримання десяти останніх рядків з масиву
function urlsFrom(data){
    const dat = data[0].data.slice(-10).reverse();
    console.log(dat);
    let i = -1;
    const dat_ = dat[dat.length - 1][0];
    const urls = dat[dat.length - 1][1];
    dat.forEach(element => {
      i++;
      const op = create('option', '', null, sel1,
        ['id', `o${i}`],
        ['title', dat[i][0]],
      );
      op.innerText = element[1];
    })
    imgId.value = urls;
}

//зчитуємо дані з таблиці відправки малюнків на гугл диск
function readUrls(){
  const key = '1YKKrqwleDfpbbaa9fwSdU5CHbCKPX1fmo43Yf9H-FTI';
  const url = 'https://schooltools.pythonanywhere.com/';
  fetch(url + "getmultiblock/" + key)
  .then(response => response.json())
  .then(data => urlsFrom(data))
  .catch(error => console.log(error));
    data = null; 
}

//TODO для уведення даних сторінки в комірки таблиці Pages
function writeRow() {
  const key = '1YKKrqwleDfpbbaa9fwSdU5CHbCKPX1fmo43Yf9H-FTI';
  const url = 'http://127.0.0.1:5000/addrow/';
  // const url = 'https://schooltools.pythonanywhere.com/addrow/';
  const data = { idTable: key, row: [1, 2] };
  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  })
    .then(response => response.json())
    .then(data => console.log(data))
    .catch(error => console.log(error));        
};

// writeRow();

function create(el, classNames, child, parent, ...dataAttr) {
  let element = null;
  try {
    element = document.createElement(el);
  } catch (error) {
    throw new Error('Unable to create HTMLElement! Give a proper tag name');
  }

  if (classNames) element.classList.add(...classNames.split(' '));

  if (child && Array.isArray(child)) {
    child.forEach(
      (childElement) => childElement && element.appendChild(childElement)
    );
  } else if (child && typeof child === 'object') {
    element.appendChild(child);
  } else if (child && typeof child === 'string') {
    element.innerHTML = child;
  }

  if (parent) {
    parent.appendChild(element);
  }

  if (dataAttr.length) {
    dataAttr.forEach(([attrName, attrValue]) => {
      if (attrValue === '') {
        element.setAttribute(attrName, '');
      }
      if (
        attrName.match(/value|id|placeholder|cols|rows|autocorrect|spellcheck|style|title|src/)
      ) {
        element.setAttribute(attrName, attrValue);
      } else {
        element.dataset[attrName] = attrValue;
      }
    });
  }
  return element;
}

const sel1 = document.getElementById('sel-1');
const imgId = document.getElementById('img-id');
const dateIns = document.getElementById('date-ins');
const res = document.getElementById('res');
const insBtn = document.getElementById('ins-btn');
const convertBtn = document.getElementById('convert-btn');
const imgInserter = document.querySelector('.img-inserter');

sel1.addEventListener('change', (e) => {
  console.log(e.target);
  console.log(e.target.selectedIndex);
  const opt = document.getElementById(`o${e.target.selectedIndex}`)
  console.log(opt.getAttribute('title'));
  dateIns.innerText = 'Дата та час вивантаження фото: ' + opt.getAttribute('title');
});

insBtn.addEventListener('click', (e) => {
  readUrls();
});
convertBtn.addEventListener('click', (e) => {
  res.innerHTML = '';
  const urls = sel1.value.split(',');
  let n = 0;
  urls.forEach(element => {
    n++;
    const id = element.split('id=')[1];
    const div = create('div', '', null, res,
      ['id', `div${n}`]
    );
    const p = create('p', 'prow', null, div,
      ['id', `p${n}`]
    );

    const img = create('img', 'img-preview', null, p,
      ['src', `http://drive.google.com/uc?export=view&id=${id}`],
    );

    const field = create('input', 'inp-res', null, p,
      ['id', `i${n}`],
      ['value', `http://drive.google.com/uc?export=view&id=${id}`],
    );
    const btn = create('button', 'copy-btn', null, p,
      ['id', `b${n}`],
    );
    btn.innerHTML = "Copy"

    btn.addEventListener('click', (e) => {
      const par = e.target.parentNode;
      const n = par.id.slice(1);
      const inp = document.querySelector(`#i${n}`);
      // console.log(value);
      inp.select();
      document.execCommand("copy");
    });

  });
})

// readUrls();
// const addCheckPanel = document.querySelector('.tox-notifications-container');
// if (addCheckPanel) {
//   addCheckPanel.style.display = "none"
// }

