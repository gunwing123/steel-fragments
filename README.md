# 정서의 파편

안개 낀 바다 위로 크롬이 자라는 인터랙티브 작품입니다. 사진을 한 번 누르면 그 자리에서 가지와 고리가 이어지고, 다시 누르면 그 순간이 고정됩니다. 고정한 뒤에도 마우스를 올리면 반사와 흔들림을 볼 수 있습니다. 사진을 바꾸거나 현재 장면을 JPG로 저장할 수 있습니다.

[작품 열기](https://gunwing123.github.io/steel-fragments/)

## 코드 구성

| 파일 | 역할 |
| --- | --- |
| [index.html](index.html) | 사진을 띄우는 캔버스와 조작 버튼을 배치합니다. |
| [app.js](app.js) | 베지어 곡선으로 크롬을 그리며 클릭, 마우스 반응, 사진 선택, JPG 저장을 처리합니다. |
| [style.css](style.css) | 화면 크기와 사진 비율에 맞춰 작품을 배치합니다. |

## 클릭과 고정

```js
surface.addEventListener('click', (event) => {
  if (!photo) return
  if (scene && !frozenFrame) {
    freezeScene()
  } else {
    startScene(event.detail ? canvasPoint(event) : previousOrigin())
  }
}, { signal })
```

## 금속 반사

```js
const rim = 0.70 + 0.30 * Math.min(1, edge[i] / rimWidth)
frontTones[i] = reflectionAt(front) * rim
tiltTones[i] = reflectionAt(shifted) * rim
```
