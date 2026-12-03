(function() {
	//#region src/steel/assets/misty-coast.webp
	var misty_coast_default = new URL("background.webp", document.currentScript && document.currentScript.tagName.toUpperCase() === "SCRIPT" && document.currentScript.src || document.baseURI).href;
	//#endregion
	//#region src/steel/assets/steel-point.svg
	var steel_point_default = "data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20width='98'%20height='116'%20viewBox='0%200%2098%20116'%3e%3cdefs%3e%3clinearGradient%20id='chrome'%20x1='.2'%20y1='.72'%20x2='.83'%20y2='.35'%3e%3cstop%20stop-color='%23262727'/%3e%3cstop%20offset='.16'%20stop-color='%239a9c9c'/%3e%3cstop%20offset='.3'%20stop-color='%23fdfefe'/%3e%3cstop%20offset='.43'%20stop-color='%23e7e7e7'/%3e%3cstop%20offset='.55'%20stop-color='%23161616'/%3e%3cstop%20offset='.67'%20stop-color='%23252626'/%3e%3cstop%20offset='.84'%20stop-color='%23e7e8e8'/%3e%3cstop%20offset='1'%20stop-color='%23727474'/%3e%3c/linearGradient%3e%3c/defs%3e%3cpath%20d='M49%207C56%2026%2078%2042%2086%2065C96%2093%2075%20110%2050%20110C25%20110%209%2094%2012%2074C16%2051%2035%2029%2049%207Z'%20fill='url(%23chrome)'%20stroke='%236b6d6d'%20stroke-width='2'/%3e%3cpath%20d='M47%2026C37%2043%2025%2061%2023%2075C20%2091%2034%20101%2049%20101C35%2095%2030%2085%2033%2071C35%2053%2042%2038%2047%2026Z'%20fill='%23fcfdfd'%20opacity='.72'/%3e%3cpath%20d='M53%2019C63%2039%2079%2056%2082%2077C83%2086%2078%2094%2070%2098C81%2083%2070%2060%2062%2050Z'%20fill='%23f7f8f8'%20opacity='.68'/%3e%3c/svg%3e";
	//#endregion
	//#region src/steel/chromeGeometry.js
	var TAU = Math.PI * 2;
	var random = (min, max) => min + Math.random() * (max - min);
	var mix = (a, b, t) => a + (b - a) * t;
	var limit = (value) => Math.max(0, Math.min(value, 1));
	function toward(point, angle, distance) {
		return {
			x: point.x + Math.cos(angle) * distance,
			y: point.y + Math.sin(angle) * distance
		};
	}
	function between(a, b, t) {
		return {
			x: mix(a.x, b.x, t),
			y: mix(a.y, b.y, t)
		};
	}
	function bezier(start, first, second, end, t) {
		const u = 1 - t;
		return {
			x: u ** 3 * start.x + 3 * u ** 2 * t * first.x + 3 * u * t ** 2 * second.x + t ** 3 * end.x,
			y: u ** 3 * start.y + 3 * u ** 2 * t * first.y + 3 * u * t ** 2 * second.y + t ** 3 * end.y
		};
	}
	function sweptCurve(start, angle, length, bend) {
		const first = toward(start, angle - bend * .52, length * .29);
		const second = toward(start, angle + bend * 1.2, length * .79);
		const end = toward(start, angle + bend * .63, length);
		return (t) => bezier(start, first, second, end, t);
	}
	function sampleTube(curve, radiusAt, steps, delay, duration) {
		const centers = Array.from({ length: steps + 1 }, (_, i) => curve(i / steps));
		return {
			points: centers.map((center, i) => {
				const before = centers[Math.max(0, i - 1)];
				const after = centers[Math.min(steps, i + 1)];
				const dx = after.x - before.x;
				const dy = after.y - before.y;
				const length = Math.hypot(dx, dy) || 1;
				return {
					...center,
					nx: -dy / length,
					ny: dx / length,
					radius: radiusAt(i / steps)
				};
			}),
			delay,
			duration
		};
	}
	function makeLobe(origin, angle, length) {
		const spine = sweptCurve(toward(origin, angle, random(4, 17)), angle, length, random(-.52, .52));
		const spread = length * random(.17, .31);
		const forkAt = random(.07, .24);
		const delay = random(0, 160);
		const duration = mix(485, 890, limit(length / 470));
		const normal = angle + Math.PI / 2;
		return {
			angle,
			length,
			spine,
			sides: [-1, 1].map((sign) => {
				const asymmetry = random(.7, 1.3);
				const root = random(8, 18);
				const taper = random(2.7, 6.4);
				const bulge = random(1.8, 5.3);
				const endWidth = random(3, 10);
				const peak = random(.17, .39);
				return sampleTube((t) => {
					const separation = Math.sin(Math.PI * limit((t - forkAt) / (1 - forkAt))) ** 1.5;
					return toward(spine(t), normal, sign * spread * asymmetry * separation);
				}, (t) => taper + root * (1 - t) ** 2 + bulge * Math.exp(-((t - peak) ** 2) / .025) + endWidth * Math.exp(-((t - .985) ** 2) / .0045), 84, delay + random(0, 62), duration);
			})
		};
	}
	function tubePoint(tube, fraction) {
		return tube.points[Math.round(fraction * (tube.points.length - 1))];
	}
	function makeFilament(lobe, sign) {
		const curve = sweptCurve(tubePoint(lobe.sides[sign > 0 ? 1 : 0], random(.3, .61)), lobe.angle + sign * random(.67, 1.19), lobe.length * random(.35, .68), sign * random(-.6, .56));
		const root = random(5, 10);
		const bulb = sign > 0 ? random(7, 13) : 0;
		return sampleTube(curve, (t) => mix(3.6, 1.3, t ** 3) + root * (1 - t) ** 3 + bulb * Math.exp(-((t - .92) ** 2) / .007), 54, random(360, 525), random(420, 590));
	}
	function makeBridge(from, to, origin) {
		const a = tubePoint(from.sides[1], random(.28, .51));
		const b = tubePoint(to.sides[0], random(.26, .48));
		const first = between(between(a, b, .24), origin, random(.15, .37));
		const second = between(between(a, b, .75), origin, random(.18, .4));
		return sampleTube((t) => bezier(a, first, second, b, t), (t) => 4.7 + 5.2 * Math.cos(Math.PI * t) ** 4, 48, random(440, 570), random(390, 550));
	}
	function distanceToFrame(origin, angle, width, height) {
		const dx = Math.cos(angle);
		const dy = Math.sin(angle);
		const xDistance = dx > 0 ? width - origin.x : origin.x;
		const yDistance = dy > 0 ? height - origin.y : origin.y;
		return Math.min(xDistance / Math.max(1e-4, Math.abs(dx)), yDistance / Math.max(1e-4, Math.abs(dy)));
	}
	function generateChromeGeometry(origin, width, height) {
		const room = limit(Math.min(origin.x, origin.y, width - origin.x, height - origin.y) / 210);
		const inward = Math.atan2(height / 2 - origin.y, width / 2 - origin.x);
		const spread = mix(Math.PI * .41, TAU, room);
		const start = room === 1 ? random(0, TAU) : inward - spread / 2 + random(-.13, .13);
		const count = Math.floor(random(4, 7));
		const longArm = Math.floor(random(0, count));
		const lobes = Array.from({ length: count }, (_, i) => {
			const angle = start + spread * ((i + random(.15, .86)) / count);
			const target = i === longArm || (i + 2) % count === longArm ? random(345, 477) : random(128, 336);
			return makeLobe(origin, angle, Math.max(95, Math.min(target, distanceToFrame(origin, angle, width, height) * .97 + 38)));
		});
		const tubes = lobes.flatMap((lobe) => lobe.sides);
		const firstBridge = Math.floor(random(0, count - 3));
		tubes.push(makeBridge(lobes[firstBridge], lobes[firstBridge + 1], origin));
		tubes.push(makeBridge(lobes[firstBridge + 2], lobes[firstBridge + 3], origin));
		const drops = [];
		for (let i = 0; i < count; i++) {
			const lobe = lobes[i];
			if (i % 2 === 0) tubes.push(makeFilament(lobe, i % 4 === 0 ? 1 : -1));
			if (i === longArm || Math.random() < .56) {
				const angle = lobe.angle + random(-.43, .43);
				const tip = lobe.spine(random(.86, 1));
				drops.push({
					...toward(tip, angle, random(23, 49)),
					angle,
					size: random(8, 26),
					delay: random(610, 930)
				});
			}
		}
		return {
			origin,
			hub: {
				...origin,
				rx: random(36, 46),
				ry: random(29, 38),
				angle: start
			},
			holes: [-1, 1].map((sign) => ({
				...toward(origin, start, sign * random(13, 19)),
				rx: random(5.4, 8.2),
				ry: random(7.7, 11.6),
				angle: start + random(-.52, .52)
			})),
			tubes,
			drops
		};
	}
	function tubeReach({ delay, duration }, age) {
		return 1 - (1 - limit((age - delay) / duration)) ** 1.65;
	}
	function chromeGrowthSites({ tubes }, width, height, age = Infinity) {
		const sites = [];
		for (const tube of tubes) {
			const reach = tubeReach(tube, age);
			for (const fraction of [
				.42,
				.68,
				.91
			]) {
				if (fraction > reach) break;
				const point = tubePoint(tube, fraction);
				if (point.x > 8 && point.x < width - 8 && point.y > 8 && point.y < height - 8) sites.push(point);
			}
		}
		return sites;
	}
	function generateChromeExtension(sites, origin, width, height) {
		const target = random(108, 218);
		let best = null;
		for (let attempt = 0; attempt < 12; attempt++) {
			const point = sites[Math.floor(random(0, sites.length))] ?? origin;
			const inward = Math.atan2(height / 2 - point.y, width / 2 - point.x);
			const tangent = point.ny === void 0 ? inward : Math.atan2(-point.nx, point.ny);
			const turn = random(.5, 1.55) * (Math.random() < .5 ? -1 : 1);
			const angle = attempt < 8 ? tangent + turn : inward + random(-.54, .54);
			const room = distanceToFrame(point, angle, width, height);
			const length = Math.min(target, Math.max(0, room - 18));
			if (!best || length > best.length) best = {
				point,
				angle,
				length
			};
			if (length === target) break;
		}
		const { point, angle } = best;
		const length = Math.max(32, best.length);
		const spine = sweptCurve(point, angle, length, random(-.56, .56));
		const wide = Math.min(7, Math.max(3.8, point.radius ?? 5));
		const tubes = (Math.random() < .58 ? [-1, 1] : [0]).map((sign) => {
			const spread = sign * length * random(.16, .25);
			const tip = random(2.6, 8);
			return sampleTube((t) => toward(spine(t), angle + Math.PI / 2, spread * Math.sin(Math.PI * t) ** 1.8), (t) => mix(wide, 2.3, t) + tip * Math.exp(-((t - .96) ** 2) / .006), 54, sign > 0 ? 110 : 0, random(975, 1110));
		});
		return {
			origin: point,
			hub: {
				x: point.x,
				y: point.y,
				rx: wide,
				ry: wide * .84,
				angle
			},
			holes: [],
			tubes,
			drops: []
		};
	}
	function addEllipse(path, { x, y, rx, ry, angle }, scale = 1) {
		path.moveTo(x + Math.cos(angle) * rx * scale, y + Math.sin(angle) * rx * scale);
		path.ellipse(x, y, rx * scale, ry * scale, angle, 0, -TAU, true);
	}
	function addTube(path, points, progress) {
		const last = (points.length - 1) * progress;
		const whole = Math.floor(last);
		const first = points[0];
		const a = points[whole];
		const b = points[Math.min(whole + 1, points.length - 1)];
		const fraction = last - whole;
		const tip = between(a, b, fraction);
		const tipRadius = mix(a.radius, b.radius, fraction);
		const tipAngle = Math.atan2(mix(a.ny, b.ny, fraction), mix(a.nx, b.nx, fraction));
		path.moveTo(first.x + first.nx * first.radius, first.y + first.ny * first.radius);
		for (let i = 1; i <= whole; i++) {
			const p = points[i];
			path.lineTo(p.x + p.nx * p.radius, p.y + p.ny * p.radius);
		}
		path.arc(tip.x, tip.y, tipRadius, tipAngle, tipAngle - Math.PI, true);
		for (let i = whole; i >= 0; i--) {
			const p = points[i];
			path.lineTo(p.x - p.nx * p.radius, p.y - p.ny * p.radius);
		}
		const startAngle = Math.atan2(first.ny, first.nx);
		path.arc(first.x, first.y, first.radius, startAngle + Math.PI, startAngle, true);
		path.closePath();
	}
	function chromeOutline({ hub, tubes }, age = Infinity) {
		const outline = new Path2D();
		addEllipse(outline, hub, mix(.17, 1, 1 - (1 - limit(age / 380)) ** 2));
		for (const tube of tubes) {
			const reach = tubeReach(tube, age);
			if (reach > 0) addTube(outline, tube.points, reach);
		}
		return outline;
	}
	function chromeHoles({ holes }) {
		const path = new Path2D();
		for (const hole of holes) addEllipse(path, hole);
		return path;
	}
	//#endregion
	//#region src/steel/chromeMaterial.js
	var DIAGONAL = Math.SQRT2;
	var ENVIRONMENT = [
		[0, 29],
		[.07, 51],
		[.15, 161],
		[.25, 230],
		[.33, 244],
		[.39, 157],
		[.432, 28],
		[.51, 17],
		[.554, 31],
		[.59, 125],
		[.635, 224],
		[.7, 246],
		[.79, 214],
		[.88, 151],
		[.96, 231],
		[1, 192]
	];
	function studioRamp() {
		const shades = /* @__PURE__ */ new Float32Array(512);
		let stop = 0;
		for (let i = 0; i < shades.length; i++) {
			const position = i / (shades.length - 1);
			while (position > ENVIRONMENT[stop + 1][0]) stop++;
			const [left, dark] = ENVIRONMENT[stop];
			const [right, light] = ENVIRONMENT[stop + 1];
			const t = (position - left) / (right - left);
			shades[i] = dark + (light - dark) * t * t * (3 - 2 * t);
		}
		return shades;
	}
	var shades = studioRamp();
	function reflectionAt(position) {
		const last = shades.length - 1;
		const sample = Math.max(0, Math.min(1, position)) * last;
		const lower = Math.floor(sample);
		const next = shades[Math.min(last, lower + 1)];
		return shades[lower] + (next - shades[lower]) * (sample - lower);
	}
	function chromeBounds({ hub, tubes }, width, height) {
		const margin = Math.max(hub.rx, hub.ry) + 3;
		let left = hub.x - margin, right = hub.x + margin;
		let top = hub.y - margin, bottom = hub.y + margin;
		for (const { points } of tubes) for (const { x, y, radius } of points) {
			left = Math.min(left, x - radius - 3);
			top = Math.min(top, y - radius - 3);
			right = Math.max(right, x + radius + 3);
			bottom = Math.max(bottom, y + radius + 3);
		}
		const x = Math.floor(Math.max(-38, left));
		const y = Math.floor(Math.max(-38, top));
		return {
			x,
			y,
			width: Math.ceil(Math.min(width + 38, right)) - x,
			height: Math.ceil(Math.min(height + 38, bottom)) - y
		};
	}
	function distanceToEdge(rgba, width, height) {
		const edge = new Float32Array(width * height);
		for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
			const i = y * width + x;
			const alpha = rgba[i * 4 + 3];
			edge[i] = alpha === 255 ? 1e4 : alpha / 255;
		}
		for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
			const i = y * width + x;
			if (edge[i] === 0) continue;
			edge[i] = Math.min(edge[i], edge[i - 1] + 1, edge[i - width] + 1, edge[i - width - 1] + DIAGONAL, edge[i - width + 1] + DIAGONAL);
		}
		for (let y = height - 2; y > 0; y--) for (let x = width - 2; x > 0; x--) {
			const i = y * width + x;
			if (edge[i] === 0) continue;
			edge[i] = Math.min(edge[i], edge[i + 1] + 1, edge[i + width] + 1, edge[i + width - 1] + DIAGONAL, edge[i + width + 1] + DIAGONAL);
		}
		return edge;
	}
	function steelColor(pixels, i, tone, alpha) {
		pixels[i] = tone * .989 + 1.5;
		pixels[i + 1] = tone + 1;
		pixels[i + 2] = tone * 1.014 + 2.5;
		pixels[i + 3] = alpha;
	}
	function smoothBevelAt(samples, index, stride) {
		return (16 * samples[index] + 14 * (samples[index - stride] + samples[index + stride]) + 9 * (samples[index - 2 * stride] + samples[index + 2 * stride]) + 4 * (samples[index - 3 * stride] + samples[index + 3 * stride]) + samples[index - 4 * stride] + samples[index + 4 * stride]) / 72;
	}
	function roundedRelief(edge, width, height, scale) {
		const depth = 14.7 * scale;
		const falloff = 4.96 * scale;
		const raw = edge.map((distance) => distance ? depth * (1 - Math.exp(-distance / falloff)) : 0);
		const horizontal = new Float32Array(raw.length);
		const rounded = new Float32Array(raw.length);
		for (let y = 0; y < height; y++) for (let x = 4; x < width - 4; x++) {
			const i = y * width + x;
			horizontal[i] = smoothBevelAt(raw, i, 1);
		}
		for (let y = 4; y < height - 4; y++) for (let x = 0; x < width; x++) {
			const i = y * width + x;
			rounded[i] = smoothBevelAt(horizontal, i, width);
		}
		return rounded;
	}
	function smoothReflections(base, tilted, frontTones, tiltTones, relief, width, height) {
		const centerWeight = 2.4;
		for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
			const i = y * width + x;
			const pixel = i * 4;
			const alpha = base[pixel + 3];
			if (!alpha) continue;
			const up = i - width, down = i + width;
			const slopeX = Math.abs(relief[i + 1] - relief[i - 1]);
			const slopeY = Math.abs(relief[down] - relief[up]);
			const horizontal = (slopeY + .015) / (slopeX + slopeY + .03);
			const vertical = 1 - horizontal;
			const leftWeight = horizontal * base[(i - 1) * 4 + 3] / 255;
			const rightWeight = horizontal * base[(i + 1) * 4 + 3] / 255;
			const upWeight = vertical * base[up * 4 + 3] / 255;
			const downWeight = vertical * base[down * 4 + 3] / 255;
			const sum = centerWeight + leftWeight + rightWeight + upWeight + downWeight;
			const front = (centerWeight * frontTones[i] + leftWeight * frontTones[i - 1] + rightWeight * frontTones[i + 1] + upWeight * frontTones[up] + downWeight * frontTones[down]) / sum;
			const shifted = (centerWeight * tiltTones[i] + leftWeight * tiltTones[i - 1] + rightWeight * tiltTones[i + 1] + upWeight * tiltTones[up] + downWeight * tiltTones[down]) / sum;
			steelColor(base, pixel, front, alpha);
			steelColor(tilted, pixel, shifted, alpha);
		}
	}
	function lightSurface(base, tilted, width, height, scale) {
		const edge = distanceToEdge(base, width, height);
		const relief = roundedRelief(edge, width, height, scale);
		const rimWidth = 1.92 * scale;
		const bendX = .0122 / scale;
		const bendY = .0084 / scale;
		const frontTones = new Uint8ClampedArray(width * height);
		const tiltTones = new Uint8ClampedArray(width * height);
		for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
			const i = y * width + x;
			if (!base[i * 4 + 3]) continue;
			const up = i - width, down = i + width;
			const dx = (relief[up - 1] - relief[up + 1] + 2 * (relief[i - 1] - relief[i + 1]) + relief[down - 1] - relief[down + 1]) / 8;
			const dy = (relief[up - 1] + 2 * relief[up] + relief[up + 1] - relief[down - 1] - 2 * relief[down] - relief[down + 1]) / 8;
			const invLengthSquared = 1 / (1 + dx * dx + dy * dy);
			const rx = 2 * dx * invLengthSquared;
			const ry = 2 * dy * invLengthSquared;
			const rz = 2 * invLengthSquared - 1;
			const bend = .052 * Math.sin(x * bendX + y * bendY);
			const front = .52 + (.51 * rx - .71 * ry + .3 * rz + bend) * .49;
			const shifted = .552 + (.62 * rx - .64 * ry + .28 * rz + bend) * .49;
			const rim = .7 + .3 * Math.min(1, edge[i] / rimWidth);
			frontTones[i] = reflectionAt(front) * rim;
			tiltTones[i] = reflectionAt(shifted) * rim;
		}
		smoothReflections(base, tilted, frontTones, tiltTones, relief, width, height);
	}
	function raster(width, height) {
		const canvas = document.createElement("canvas");
		canvas.width = width;
		canvas.height = height;
		return canvas;
	}
	function createChromeMaterial(geometry, width, height, scale) {
		const bounds = chromeBounds(geometry, width, height);
		const base = raster(Math.ceil(bounds.width * scale), Math.ceil(bounds.height * scale));
		const tilt = raster(base.width, base.height);
		const ctx = base.getContext("2d", { willReadFrequently: true });
		const tiltCtx = tilt.getContext("2d");
		ctx.setTransform(base.width / bounds.width, 0, 0, base.height / bounds.height, -bounds.x * base.width / bounds.width, -bounds.y * base.height / bounds.height);
		ctx.fillStyle = "#fff";
		ctx.fill(chromeOutline(geometry));
		ctx.globalCompositeOperation = "destination-out";
		ctx.fill(chromeHoles(geometry));
		const front = ctx.getImageData(0, 0, base.width, base.height);
		const shifted = tiltCtx.createImageData(base.width, base.height);
		lightSurface(front.data, shifted.data, base.width, base.height, scale);
		ctx.putImageData(front, 0, 0);
		tiltCtx.putImageData(shifted, 0, 0);
		return {
			base,
			tilt,
			bounds
		};
	}
	//#endregion
	//#region src/steel/steelComposition.js
	var SPREAD_MS = 1240;
	var RENDER_SCALE = 1.6;
	var FIRST_EXTENSION_MS = 2250;
	var EXTENSION_INTERVAL_MS = 970;
	var EXTENSION_DURATION_MS = 2100;
	var MAX_GROWTH_SITES = 84;
	function setSteelCanvasResolution(ctx, width, height) {
		const { canvas } = ctx;
		canvas.width = Math.round(width * RENDER_SCALE);
		canvas.height = Math.round(height * RENDER_SCALE);
		ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
		ctx.imageSmoothingQuality = "high";
	}
	function createSteelLayer(width, height, options) {
		const layer = document.createElement("canvas");
		const ctx = layer.getContext("2d", options);
		setSteelCanvasResolution(ctx, width, height);
		return {
			layer,
			ctx
		};
	}
	function generateSteelForm(origin, width, height) {
		const geometry = generateChromeGeometry(origin, width, height);
		const growth = {
			...createSteelLayer(width, height),
			width,
			height,
			sites: [],
			active: [],
			nextAt: FIRST_EXTENSION_MS
		};
		return {
			...geometry,
			metal: createChromeMaterial(geometry, width, height, RENDER_SCALE),
			growth
		};
	}
	function settleExtension(growth, extension) {
		drawChrome(growth.ctx, null, extension, SPREAD_MS);
		growth.sites.push(...chromeGrowthSites(extension, growth.width, growth.height));
		const extra = growth.sites.length - MAX_GROWTH_SITES;
		if (extra > 0) growth.sites.splice(0, extra);
	}
	function advanceSteelGrowth(scene, { elapsed, age, reduced }) {
		const { growth } = scene;
		const { width, height } = growth;
		while (growth.active.length && (reduced || elapsed - growth.active[0].startedAt >= EXTENSION_DURATION_MS)) settleExtension(growth, growth.active.shift());
		if (elapsed < growth.nextAt) return;
		if (!growth.sites.length) growth.sites = chromeGrowthSites(scene, width, height, age);
		const geometry = generateChromeExtension(growth.sites, scene.origin, width, height);
		const extension = {
			...geometry,
			metal: createChromeMaterial(geometry, width, height, RENDER_SCALE),
			startedAt: elapsed
		};
		if (reduced) settleExtension(growth, extension);
		else growth.active.push(extension);
		growth.nextAt = elapsed + EXTENSION_INTERVAL_MS;
	}
	function prepareSteelPhoto(image, width, height) {
		const { layer, ctx } = createSteelLayer(width, height, { alpha: false });
		const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
		const fittedWidth = image.naturalWidth * scale;
		const fittedHeight = image.naturalHeight * scale;
		ctx.fillStyle = "#171b17";
		ctx.fillRect(0, 0, width, height);
		ctx.drawImage(image, (width - fittedWidth) / 2, (height - fittedHeight) / 2, fittedWidth, fittedHeight);
		return {
			layer,
			width,
			height
		};
	}
	function drawDrops(ctx, droplet, { origin, drops }, age) {
		for (const { x, y, angle, size, delay } of drops) {
			const progress = Math.min(1, (age - delay) / 240);
			if (progress <= 0) continue;
			const reach = .86 + .14 * (1 - (1 - progress) ** 2);
			const diameter = size * (.35 + .65 * progress);
			ctx.save();
			ctx.globalAlpha = progress;
			ctx.translate(origin.x + (x - origin.x) * reach, origin.y + (y - origin.y) * reach);
			ctx.rotate(angle + Math.PI / 2);
			ctx.drawImage(droplet, -diameter / 2, -diameter / 2, diameter, diameter);
			ctx.restore();
		}
	}
	function drawChrome(ctx, droplet, scene, age, shimmer = 0) {
		const { metal } = scene;
		const { x, y, width, height } = metal.bounds;
		const expanding = age < SPREAD_MS;
		const rollingLight = .64 * Math.sin(Math.PI * Math.min(1, age / SPREAD_MS));
		ctx.save();
		if (expanding) ctx.clip(chromeOutline(scene, age));
		ctx.drawImage(metal.base, x, y, width, height);
		const reflection = Math.max(rollingLight, shimmer);
		if (reflection > .002) {
			ctx.globalAlpha = reflection;
			ctx.drawImage(metal.tilt, x, y, width, height);
		}
		ctx.restore();
		if (droplet) drawDrops(ctx, droplet, scene, age);
	}
	function drawGrowingChrome(ctx, droplet, scene, pointer, now, age, elapsed) {
		const { origin, growth } = scene;
		const hover = pointer ? .3 + .7 * Math.max(0, 1 - Math.hypot(pointer.x - origin.x, pointer.y - origin.y) / 500) : 0;
		const shimmer = hover * (.24 + .21 * Math.sin(now * .011));
		ctx.save();
		if (hover) {
			const lean = (pointer.x - origin.x) / 500;
			ctx.translate(origin.x + hover * 2.1 * Math.sin(now * .018), origin.y + hover * 1.7 * Math.cos(now * .016));
			ctx.rotate(hover * (lean * .008 + Math.sin(now * .014) * .006));
			ctx.translate(-origin.x, -origin.y);
		}
		ctx.drawImage(growth.layer, 0, 0, growth.width, growth.height);
		for (const extension of growth.active) drawChrome(ctx, null, extension, Math.min(1, Math.max(0, (elapsed - extension.startedAt) / EXTENSION_DURATION_MS)) * SPREAD_MS);
		drawChrome(ctx, droplet, scene, age, shimmer);
		ctx.restore();
	}
	function drawOriginMarker(ctx, { x, y }) {
		ctx.save();
		ctx.beginPath();
		ctx.arc(x, y, 30, 0, Math.PI * 2);
		ctx.moveTo(x - 10, y);
		ctx.lineTo(x + 10, y);
		ctx.moveTo(x, y - 10);
		ctx.lineTo(x, y + 10);
		ctx.lineWidth = 4;
		ctx.strokeStyle = "#172029d9";
		ctx.stroke();
		ctx.lineWidth = 1.5;
		ctx.strokeStyle = "#f1faffdc";
		ctx.stroke();
		ctx.restore();
	}
	function drawSteelScene(ctx, photo, droplet, scene, { markerVisible, pointer = null, now = 0, age = SPREAD_MS, elapsed = 0 }) {
		ctx.drawImage(photo.layer, 0, 0, photo.width, photo.height);
		if (!scene) return;
		drawGrowingChrome(ctx, droplet, scene, pointer, now, age, elapsed);
		if (markerVisible) drawOriginMarker(ctx, scene.origin);
	}
	//#endregion
	//#region src/steel/steelStudy.js
	var SPREAD_DURATION_MS = 3e3;
	var LOGICAL_EDGE = 960;
	async function loadImage(url) {
		const image = new Image();
		image.src = url;
		await image.decode();
		return image;
	}
	function createSteelStudy(panel) {
		const canvas = panel.querySelector("canvas");
		const ctx = canvas.getContext("2d", { alpha: false });
		const status = panel.querySelector(".steel-status");
		if (!ctx) {
			status.textContent = "이 브라우저에서 작품을 표시할 수 없어요.";
			return () => {};
		}
		const surface = panel.querySelector(".steel-surface");
		const photoName = panel.querySelector(".steel-photo-name");
		const variation = panel.querySelector(".steel-variation");
		const fileInput = panel.querySelector("#steel-photo");
		const marker = panel.querySelector(".steel-marker");
		const photoButton = panel.querySelector("[data-steel-action=\"photo\"]");
		const save = panel.querySelector("[data-steel-action=\"save\"]");
		const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
		const events = new AbortController();
		const { signal } = events;
		let photo, droplet, scene;
		let sceneNumber = 0;
		let pointer = null;
		let startedAt = 0;
		let displayedFrame = null;
		let frozenFrame = null;
		let frameId = null;
		let uploadRequest = 0;
		function updateControls() {
			const phase = scene ? frozenFrame ? "frozen" : "running" : "idle";
			panel.dataset.phase = phase;
			surface.disabled = !photo;
			const actionLabel = phase === "running" ? "사진을 눌러 장면 고정" : phase === "frozen" ? "사진을 눌러 새 변주 시작" : "사진을 눌러 시작";
			surface.setAttribute("aria-label", actionLabel);
			marker.disabled = !scene;
			save.disabled = !photo;
			variation.textContent = scene ? `변주 ${sceneNumber} · ${frozenFrame ? "고정됨" : "진행 중"}` : photo ? "원본" : "";
		}
		function requestDraw() {
			if (frameId === null && photo && !signal.aborted) frameId = requestAnimationFrame(render);
		}
		function currentFrame(now) {
			const reduced = motionPreference.matches;
			const elapsed = Math.max(0, now - startedAt);
			const progress = Math.min(1, elapsed / SPREAD_DURATION_MS);
			return {
				elapsed,
				reduced,
				age: reduced ? SPREAD_MS : progress * SPREAD_MS,
				droplet
			};
		}
		function paint(now) {
			displayedFrame = scene ? frozenFrame ?? currentFrame(now) : null;
			if (scene && !frozenFrame) advanceSteelGrowth(scene, displayedFrame);
			const hover = motionPreference.matches ? null : pointer;
			drawSteelScene(ctx, photo, displayedFrame?.droplet, scene, {
				...displayedFrame,
				now,
				pointer: hover,
				markerVisible: marker.checked
			});
			return hover !== null;
		}
		function render(now) {
			frameId = null;
			const hovering = paint(now);
			if (scene && (!frozenFrame || hovering)) requestDraw();
		}
		function setPhoto(image, name) {
			const ratio = Math.max(.4, Math.min(2.5, image.naturalWidth / image.naturalHeight));
			const width = Math.round(LOGICAL_EDGE * Math.min(1, ratio));
			const height = Math.round(LOGICAL_EDGE * Math.min(1, 1 / ratio));
			photo = prepareSteelPhoto(image, width, height);
			setSteelCanvasResolution(ctx, width, height);
			panel.style.setProperty("--photo-ratio", String(width / height));
			photoName.textContent = name;
			photoName.title = name;
			scene = null;
			sceneNumber = 0;
			pointer = null;
			displayedFrame = null;
			frozenFrame = null;
			updateControls();
			requestDraw();
		}
		function previousOrigin() {
			return scene?.origin ?? {
				x: photo.width / 2,
				y: photo.height / 2
			};
		}
		function canvasPoint(event) {
			const rect = canvas.getBoundingClientRect();
			return {
				x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)) * photo.width,
				y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)) * photo.height
			};
		}
		function updateHover(event) {
			if (!photo || event.pointerType === "touch") return;
			pointer = canvasPoint(event);
			if (scene) requestDraw();
		}
		function clearHover() {
			pointer = null;
			if (scene) requestDraw();
		}
		function startScene(origin) {
			scene = generateSteelForm(origin, photo.width, photo.height);
			sceneNumber++;
			startedAt = performance.now();
			displayedFrame = null;
			frozenFrame = null;
			status.textContent = "";
			updateControls();
			requestDraw();
		}
		function freezeScene() {
			frozenFrame = displayedFrame ?? currentFrame(performance.now());
			updateControls();
			requestDraw();
			status.textContent = "다시 누르면 새 변주가 시작됩니다.";
		}
		async function changePhoto() {
			const file = fileInput.files[0];
			fileInput.value = "";
			if (!file) return;
			const request = ++uploadRequest;
			status.textContent = "새 사진을 불러오는 중…";
			const objectUrl = URL.createObjectURL(file);
			try {
				const nextPhoto = await loadImage(objectUrl);
				if (signal.aborted || request !== uploadRequest) return;
				setPhoto(nextPhoto, file.name);
				status.textContent = "새 사진을 열었어요. 사진을 눌러 시작하세요.";
			} catch {
				if (!signal.aborted && request === uploadRequest) status.textContent = "사진을 열 수 없어요. JPG, PNG 또는 WebP로 다시 선택해 주세요.";
			} finally {
				URL.revokeObjectURL(objectUrl);
			}
		}
		function saveScene() {
			if (!photo) return;
			paint(performance.now());
			const fileName = scene ? `steel-study-${String(sceneNumber).padStart(2, "0")}.jpg` : "steel-study-original.jpg";
			canvas.toBlob((blob) => {
				if (signal.aborted) return;
				if (!blob) {
					status.textContent = "장면을 저장할 수 없어요.";
					return;
				}
				const url = URL.createObjectURL(blob);
				const link = document.createElement("a");
				link.href = url;
				link.download = fileName;
				document.body.append(link);
				link.click();
				link.remove();
				setTimeout(() => URL.revokeObjectURL(url), 1e3);
				status.textContent = "현재 장면을 JPG로 저장했어요.";
			}, "image/jpeg", .96);
		}
		function handleShortcut(event) {
			if (!photo || event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
			switch (event.key.toLowerCase()) {
				case "r":
					startScene(previousOrigin());
					break;
				case "m":
					marker.click();
					break;
				case "s":
					saveScene();
					break;
				default: return;
			}
			event.preventDefault();
		}
		surface.addEventListener("pointerenter", updateHover, { signal });
		surface.addEventListener("pointermove", updateHover, { signal });
		surface.addEventListener("pointerleave", clearHover, { signal });
		surface.addEventListener("pointercancel", clearHover, { signal });
		surface.addEventListener("click", (event) => {
			if (!photo) return;
			if (scene && !frozenFrame) freezeScene();
			else startScene(event.detail ? canvasPoint(event) : previousOrigin());
		}, { signal });
		photoButton.addEventListener("click", () => fileInput.click(), { signal });
		fileInput.addEventListener("change", changePhoto, { signal });
		photoButton.disabled = false;
		save.addEventListener("click", saveScene, { signal });
		marker.addEventListener("change", requestDraw, { signal });
		panel.addEventListener("keydown", handleShortcut, { signal });
		motionPreference.addEventListener("change", requestDraw, { signal });
		window.addEventListener("blur", clearHover, { signal });
		async function loadDefaultPhoto() {
			try {
				const background = await loadImage(misty_coast_default);
				if (signal.aborted || photo) return;
				setPhoto(background, "안개 낀 바다");
				if (!uploadRequest) status.textContent = "";
			} catch {
				if (!signal.aborted && !uploadRequest) status.textContent = "기본 사진을 열 수 없어요. 사진 바꾸기로 사진을 선택해 주세요.";
			}
		}
		async function loadDroplet() {
			try {
				const image = await loadImage(steel_point_default);
				if (signal.aborted) return;
				droplet = image;
				if (scene) requestDraw();
			} catch {}
		}
		loadDroplet();
		loadDefaultPhoto();
		return () => {
			events.abort();
			if (frameId !== null) cancelAnimationFrame(frameId);
		};
	}
	//#endregion
	//#region src/steel/main.js
	createSteelStudy(document.querySelector("#steel-study"));
	//#endregion
})();
