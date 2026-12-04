# 정서의 파편

안개 낀 바다 위에 금속 가지가 자라는 3D 인터랙티브 작품입니다. 크기, Node, Leaf, 색을 정하고 사진을 눌러 크롬을 만듭니다. 두 번째 클릭으로 성장을 고정한 뒤 새로운 설정으로 다음 크롬을 더할 수 있습니다.

[작품 열기](https://gunwing123.github.io/steel-fragments/)

## 조작

- **Node**는 가지가 갈라지는 지점 수이고, **Leaf**는 끝이 열린 가지 수입니다.
- 드래그하면 그 크롬의 앞면, 옆면, 뒷면을 볼 수 있습니다. **Shift + 드래그**로 위치를 옮깁니다.
- 사진 위에서 **휠**을 굴리면 사진과 크롬이 함께 확대·축소됩니다. 사진에 초점을 둔 상태에서 **↑**를 누르면 화면 중앙을 향해 전진하고 **↓**로 후진합니다. **보기 초기화**로 처음 시점에 돌아옵니다.
- **사진 바꾸기**로 내 사진을 열고, **JPG 저장**으로 현재 장면을 저장합니다.

## 코드 구성

| 파일 | 역할 |
| --- | --- |
| [index.html](index.html) | 설정 패널과 작품을 띄우는 캔버스를 배치합니다. |
| [app.js](app.js) | 3D 곡면, 금속 반사, 마우스와 키보드로 움직이는 카메라, 사진과 JPG 저장을 처리합니다. |
| [style.css](style.css) | 화면 크기와 사진 비율에 맞춰 작품을 배치합니다. |

새 조각을 만들 때 입력값을 읽어 그 조각에 적용합니다.

```js
growing = stage.add(origin, readSettings())
startedAt = performance.now()
```

드래그 방향과 거리로 선택한 조각을 3D 공간에서 회전시킵니다.

```js
axis.set(dy / distance, dx / distance, 0)
turn.setFromAxisAngle(axis, distance * 0.012)
piece.root.quaternion.premultiply(turn).normalize()
```
