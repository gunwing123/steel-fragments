# 정서의 파편

안개 낀 바다 위에 금속 가지가 자라는 3D 인터랙티브 작품입니다. 오른쪽 위 **설정**에서 크기, Node, Leaf, 색을 정한 뒤 사진 위에 크롬을 더할 수 있습니다. 기본 시점의 사진은 비율을 유지하며 브라우저를 채웁니다. 카메라를 옮기거나 축소하면 사진 가장자리 밖까지 볼 수 있습니다.

[작품 열기](https://gunwing123.github.io/steel-fragments/)

## 조작

- **Node**는 가지가 갈라지는 지점 수이고, **Leaf**는 끝이 열린 가지 수입니다.
- **휠 버튼을 누른 채 드래그**해 시선을 돌립니다. **↑ / ↓**로 전진·후진하고 **← / →**로 좌우 이동합니다. 사진의 바깥이나 뒷면까지 이동할 수 있습니다. 휠로 확대·축소하고 **0**으로 처음 시점에 돌아옵니다.
- 크롬을 **드래그**해 회전하고 **Shift + 드래그** 또는 **Shift + 방향키**로 이동합니다. 마우스를 올리고 **Delete**를 누르면 그 조각을 지웁니다. **Ctrl + Z**로 최근에 지운 조각부터 원래 위치와 모양으로 복원합니다. 자라던 조각은 삭제 직전 모양으로 고정됩니다.
- 사진에서 **클릭**하거나 마우스를 둔 지점에서 **Space**를 누르면 새 크롬이 자랍니다. 한 번 더 누르면 성장이 고정됩니다.
- 설정 창의 **사진 바꾸기**로 내 사진을 열고, **JPG 저장**으로 현재 장면을 저장합니다.

## 코드 구성

| 파일 | 역할 |
| --- | --- |
| [index.html](index.html) | 설정 패널과 작품을 띄우는 캔버스를 배치합니다. |
| [app.js](app.js) | 3D 곡면, 금속 반사, 마우스와 키보드로 움직이는 카메라, 사진과 JPG 저장을 처리합니다. |
| [style.css](style.css) | 사진, 왼쪽 위 조작키, 오른쪽 위 설정 창의 배치를 담당합니다. |

새 조각을 만들 때 입력값을 읽어 그 조각에 적용합니다.

```js
growing = stage.add(origin, readSettings())
startedAt = performance.now()
```

드래그 방향과 거리로 선택한 조각을 3D 공간에서 회전시킵니다.

```js
axis.set(dy / distance, dx / distance, 0).applyQuaternion(camera.quaternion)
turn.setFromAxisAngle(axis, distance * 0.012)
piece.root.quaternion.premultiply(turn).normalize()
```
