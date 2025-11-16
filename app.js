// 请将 YOUR_API_KEY 替换为你在高德平台获取的实际API Key

// 全局变量
var map;
var driving;
var currentRoute;

// 初始化地图
function initMap() {
    // 岭南师范学院经纬度（请根据实际情况调整）
    var schoolCenter = [110.245919,21.185337];
    
    // 创建地图实例
    map = new AMap.Map('map', {
        zoom: 16,           // 缩放级别
        center: schoolCenter, // 中心点坐标
        viewMode: '3D',     // 使用3D视图
        pitch: 45,          // 俯仰角
        rotation: -15,      // 旋转角度
        mapStyle: 'amap://styles/fresh', // 地图样式-清新版
    });

    // 添加工具条控件
    map.addControl(new AMap.ToolBar());
    
    // 添加比例尺控件
    map.addControl(new AMap.Scale());

    // 初始化路线规划服务
    driving = new AMap.Driving({
        map: map,
        panel: 'route-info',
        policy: AMap.DrivingPolicy.LEAST_TIME // 最短时间策略
    });

    // 校园美食地点数据
    var foodLocations = [
        {
            name: "鲲园",
            position: [110.250686,21.184491],
            type: "食堂",
            address: "学校东区",
            hours: "06:30-21:00",
            recommend: "特色小炒、潮汕汤粉、港式烧腊、麻辣香锅",
            price: "￥10-20",
            crowded: "中等",
            image: "https://example.com/canteen1.jpg",
            icon: "canteen"
        },
        {
            name: "瑞幸咖啡",
            position: [110.252368,21.185718],
            type: "奶茶店",
            address: "商业街",
            hours: "09:00-21:30",
            recommend: "生椰拿铁、橙c美式、鲜萃轻轻茉莉等",
            price: "￥15-35", 
            crowded: "较少",
            image: "https://example.com/coffee.jpg",
            icon: "coffee"
        },
        {
            name: "古茗",
            position: [110.251779,21.185936],
            type: "奶茶店",
            address: "商业街",
            hours: "07:00-22:30",
            recommend: "拿铁、美式、奶茶、果茶",
            price: "￥9-20",
            crowded: "拥挤",
            phone: "",
            image: "https://example.com/snack.jpg", 
            icon: "coffee"
        },
        {
            name: "岭南师范校园生活超市",
            position: [110.251892,21.186222],
            type: "便利店",
            address: "商业街",
            hours: "24小时",
            recommend: "饮料、雪糕、零食",
            price: "￥2-20",
            crowded: "中等",
            image: "https://example.com/store.jpg",
            icon: "store"
        },
        {
            name: "师苑超市",
            position: [110.250773,21.184482],
            type: "便利店",
            address: "鲲园门口",
            hours: "24小时",
            recommend: "饮料、雪糕、零食",
            price: "￥2-20",
            crowded: "中等",
            image: "https://example.com/store.jpg",
            icon: "store"
        },
        {
            name: "范堡王",
            position: [110.252009,21.185893],
            type: "小吃店",
            address: "商业街",
            hours: "09:50-22:30",
            recommend: "汉堡、薯条、炸鸡",
            price: "￥4-70",
            crowded: "中等",
            image: "https://example.com/store.jpg",
            icon: "snack"
        }
        // 可以继续添加更多地点...
    ];

    // 图标配置
    var iconConfig = {
        'canteen': 'https://a.amap.com/jsapi_demos/static/demo-center/icons/poi-marker-1.png',
        'coffee': 'https://a.amap.com/jsapi_demos/static/demo-center/icons/poi-marker-2.png', 
        'snack': 'https://a.amap.com/jsapi_demos/static/demo-center/icons/poi-marker-3.png',
        'store': 'https://a.amap.com/jsapi_demos/static/demo-center/icons/poi-marker-4.png'
    };

    // 颜色配置
    var colorConfig = {
        '食堂': '#ff6b6b',
        '奶茶店': '#4ecdc4',
        '便利店': '#96ceb4',
        '小吃店': '#45b7d1'
    };

    // 存储所有标记点
    var allMarkers = [];

    // 创建标记点
    foodLocations.forEach(function(location) {
        var marker = new AMap.Marker({
            position: location.position,
            title: location.name,
            icon: iconConfig[location.icon],
            offset: new AMap.Pixel(-13, -30),
            extData: location // 存储额外数据
        });

        // 信息窗口内容
        var infoWindow = new AMap.InfoWindow({
            content: createInfoWindowContent(location),
            offset: new AMap.Pixel(0, -30)
        });

        // 点击标记点显示信息窗口
        marker.on('click', function() {
            infoWindow.open(map, marker.getPosition());
        });

        // 将标记点添加到地图
        marker.setMap(map);
        allMarkers.push({
            marker: marker,
            type: location.type
        });
    });

    // 创建信息窗口内容 - 添加导航按钮
    function createInfoWindowContent(location) {
        var crowdedColor = location.crowded === '拥挤' ? 'red' : 
                          location.crowded === '中等' ? 'orange' : 'green';
        
        return `
            <div style="padding: 10px; max-width: 280px;">
                <h3 style="margin: 0 0 8px 0; color: #1890ff;">${location.name}</h3>
                <p style="margin: 4px 0;"><strong>类型:</strong> ${location.type}</p>
                <p style="margin: 4px 0;"><strong>地址:</strong> ${location.address}</p>
                <p style="margin: 4px 0;"><strong>营业时间:</strong> ${location.hours}</p>
                <p style="margin: 4px 0;"><strong>推荐菜品:</strong> ${location.recommend}</p>
                <p style="margin: 4px 0;"><strong>人均价格:</strong> ${location.price}</p>
                <p style="margin: 4px 0;">
                    <strong>拥挤程度:</strong> 
                    <span style="color: ${crowdedColor};">${location.crowded}</span>
                </p>
                ${location.phone ? `<p style="margin: 4px 0;"><strong>电话:</strong> ${location.phone}</p>` : ''}
                
                <!-- 导航按钮区域 -->
                <div style="margin-top: 12px; border-top: 1px solid #eee; padding-top: 12px;">
                    <h4 style="margin: 0 0 8px 0; font-size: 14px;">🚗 导航前往</h4>
                    <button class="nav-btn" onclick="startNavigation(${location.position[0]}, ${location.position[1]}, '${location.name}')">
                        开始导航
                    </button>
                    <button class="nav-btn secondary" onclick="openInAMapApp(${location.position[0]}, ${location.position[1]}, '${location.name}')">
                        高德地图App
                    </button>
                </div>
            </div>
        `;
    }

    // 筛选功能
    var checkboxes = document.querySelectorAll('.filter input[type="checkbox"]');
    checkboxes.forEach(function(checkbox) {
        checkbox.addEventListener('change', function() {
            filterMarkers();
        });
    });

    function filterMarkers() {
        var selectedTypes = [];
        checkboxes.forEach(function(checkbox) {
            if (checkbox.checked) {
                selectedTypes.push(checkbox.getAttribute('data-type'));
            }
        });

        allMarkers.forEach(function(item) {
            if (selectedTypes.includes(item.type)) {
                item.marker.show();
            } else {
                item.marker.hide();
            }
        });
    }

    // 添加校园边界（可选）
    addSchoolBoundary(map);
}

// 导航功能函数
function startNavigation(lng, lat, name) {
    // 显示导航面板
    document.getElementById('route-panel').style.display = 'block';
    
    // 清除之前的路线
    driving.clear();
    
    // 获取用户当前位置
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                var userLng = position.coords.longitude;
                var userLat = position.coords.latitude;
                
                // 规划路线
                driving.search(
                    [userLng, userLat],
                    [lng, lat],
                    function(status, result) {
                        if (status === 'complete') {
                            console.log('路线规划完成: ' + name);
                        } else {
                            console.error('路线规划失败: ', result);
                            document.getElementById('route-info').innerHTML = 
                                '<p style="color: red; text-align: center;">路线规划失败，请重试</p>';
                        }
                    }
                );
            },
            function(error) {
                console.error('获取位置失败: ', error);
                // 如果无法获取位置，使用地图中心作为起点
                var center = map.getCenter();
                driving.search(
                    [center.lng, center.lat],
                    [lng, lat],
                    function(status, result) {
                        if (status === 'complete') {
                            console.log('路线规划完成（使用地图中心）: ' + name);
                        } else {
                            console.error('路线规划失败: ', result);
                            document.getElementById('route-info').innerHTML = 
                                '<p style="color: red; text-align: center;">路线规划失败，请重试</p>';
                        }
                    }
                );
            },
            {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0
            }
        );
    } else {
        alert('您的浏览器不支持地理定位功能');
    }
}

// 打开高德地图App
function openInAMapApp(lng, lat, name) {
    // 高德地图URL Scheme
    var url = `amapuri://route/plan/?dlat=${lat}&dlon=${lng}&dname=${encodeURIComponent(name)}&dev=0&t=0`;
    
    // 尝试打开App
    window.location.href = url;
    
    // 如果App没有安装，跳转到高德地图网页版
    setTimeout(function() {
        window.location.href = `https://uri.amap.com/navigation?to=${lng},${lat},${encodeURIComponent(name)}&callnative=1`;
    }, 500);
}

// 清除导航
function clearNavigation() {
    driving.clear();
    document.getElementById('route-panel').style.display = 'none';
    document.getElementById('route-info').innerHTML = 
        '<p style="color: #666; text-align: center; padding: 20px;">点击地图上的地点，然后选择导航方式</p>';
}

// 添加校园边界多边形
function addSchoolBoundary(map) {
    // 岭南师范学院边界坐标（需要根据实际地形调整）
    var schoolBoundary = [
        [110.253038,21.184965],
        [110.243329,21.179466], 
        [110.238875,21.186362],
        [110.248973,21.192224]
    ];

    var polygon = new AMap.Polygon({
        path: schoolBoundary,
        strokeColor: "#1890ff",
        strokeWeight: 2,
        strokeOpacity: 0.8,
        fillColor: "#1890ff",
        fillOpacity: 0.1
    });

    map.add(polygon);
}

// 页面加载完成后初始化地图
window.onload = initMap;