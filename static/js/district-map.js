(() => {
    const map = document.getElementById('district-map');
    const status = document.getElementById('map-status');
    const districtKeys = JSON.parse(map.dataset.districtKeys);
    const districtNames = JSON.parse(map.dataset.districtNames);
    const dataUrl = 'https://cdn.jsdelivr.net/gh/yashveeeeeeer/india-geodata@main/docs/maps/data/districts.topo.json';
    const svgNamespace = 'http://www.w3.org/2000/svg';

    function setStatus(message) {
        status.textContent = message;
    }

    async function renderDistrictMap() {
        const response = await fetch(dataUrl);
        if (!response.ok) throw new Error('District boundaries could not be loaded');

        const topology = await response.json();
        const allDistricts = topojson.feature(topology, topology.objects.districts).features;
        const features = allDistricts.filter(feature =>
            feature.properties.state === 'Karnataka' && districtKeys[feature.properties.name]
        );

        if (features.length !== Object.keys(districtKeys).length) {
            throw new Error('District boundary data is incomplete');
        }

        const collection = { type: 'FeatureCollection', features };
        const projection = d3.geoMercator().fitExtent([[18, 18], [782, 622]], collection);
        const pathGenerator = d3.geoPath(projection);
        const group = document.createElementNS(svgNamespace, 'g');

        features.forEach((feature, index) => {
            const sourceName = feature.properties.name;
            const name = districtNames[sourceName];
            const key = districtKeys[sourceName];
            const link = document.createElementNS(svgNamespace, 'a');
            const shape = document.createElementNS(svgNamespace, 'path');
            const title = document.createElementNS(svgNamespace, 'title');

            link.setAttribute('class', 'district-link');
            link.setAttribute('href', `/dist/${encodeURIComponent(key)}`);
            link.setAttribute('aria-label', `Open ${name} district`);
            shape.setAttribute('class', `district-shape district-color-${index % 5}`);
            shape.setAttribute('d', pathGenerator(feature));
            title.textContent = name;
            link.append(shape, title);
            link.addEventListener('mouseenter', () => setStatus(name));
            link.addEventListener('focus', () => setStatus(name));
            link.addEventListener('mouseleave', () => setStatus('Select any district on the map'));
            link.addEventListener('blur', () => setStatus('Select any district on the map'));
            group.appendChild(link);
        });

        map.replaceChildren(group);
        map.setAttribute('aria-busy', 'false');
        setStatus('Select any district on the map');
    }

    renderDistrictMap().catch(() => {
        map.setAttribute('aria-busy', 'false');
        setStatus('The map could not load. Use the district list to continue.');
    });
})();