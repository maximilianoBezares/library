/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9815573770491803, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "GET /books/23"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/22"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/21"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/20"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/27"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/26"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/25"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/24"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/29"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/28"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/34"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/33"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/32"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/31"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/38"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/37"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/36"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/35"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/109"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/30"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/102"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/101"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/104"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/103"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/106"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/105"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/108"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/107"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/39"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/100"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/45"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/44"], "isController": false}, {"data": [0.9877049180327869, 500, 1500, "GET /books"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/43"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/42"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/49"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/48"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/47"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/46"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/41"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/40"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/56"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/55"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/54"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/53"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/1"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/59"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/58"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/57"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/4"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/5"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/2"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/3"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/8"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/52"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/9"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/51"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/6"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/50"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/7"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/67"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/66"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/65"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/64"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/69"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/68"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/63"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/62"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/61"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/60"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/78"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/77"], "isController": false}, {"data": [0.9385245901639344, 500, 1500, "GET /loans/overdue"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/76"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/75"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/79"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/70"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/74"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/73"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/72"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/71"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/89"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/88"], "isController": false}, {"data": [1.0, 500, 1500, "GET /members"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/87"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/86"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/81"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/80"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/85"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/84"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/83"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/82"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/113"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/112"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/115"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/114"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/117"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/116"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/119"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/118"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/111"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/110"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/12"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/11"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/99"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/10"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/98"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/97"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/16"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/15"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/14"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/13"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/92"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/91"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/90"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/96"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/95"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/94"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/93"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/19"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/18"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/17"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/120"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/122"], "isController": false}, {"data": [1.0, 500, 1500, "GET /books/121"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 488, 0, 0.0, 122.21311475409836, 2, 2618, 63.5, 302.1, 389.54999999999905, 835.2200000000014, 8.13021675024574, 223.4322383450927, 1.31225738466921], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET /books/23", 1, 0, 0.0, 5.0, 5, 5, 5.0, 5.0, 5.0, 5.0, 200.0, 42.1875, 29.296875], "isController": false}, {"data": ["GET /books/22", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/21", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/20", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/27", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/26", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/25", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/24", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/29", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/28", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/34", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/33", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/32", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/31", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/38", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/37", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/36", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/35", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/109", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.63802083333333, 49.153645833333336], "isController": false}, {"data": ["GET /books/30", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/102", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.63802083333333, 49.153645833333336], "isController": false}, {"data": ["GET /books/101", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.63802083333333, 49.153645833333336], "isController": false}, {"data": ["GET /books/104", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.978515625, 36.865234375], "isController": false}, {"data": ["GET /books/103", 1, 0, 0.0, 2.0, 2, 2, 2.0, 2.0, 2.0, 2.0, 500.0, 105.95703125, 73.73046875], "isController": false}, {"data": ["GET /books/106", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.63802083333333, 49.153645833333336], "isController": false}, {"data": ["GET /books/105", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.63802083333333, 49.153645833333336], "isController": false}, {"data": ["GET /books/108", 1, 0, 0.0, 5.0, 5, 5, 5.0, 5.0, 5.0, 5.0, 200.0, 42.3828125, 29.4921875], "isController": false}, {"data": ["GET /books/107", 1, 0, 0.0, 2.0, 2, 2, 2.0, 2.0, 2.0, 2.0, 500.0, 105.95703125, 73.73046875], "isController": false}, {"data": ["GET /books/39", 1, 0, 0.0, 2.0, 2, 2, 2.0, 2.0, 2.0, 2.0, 500.0, 105.46875, 73.2421875], "isController": false}, {"data": ["GET /books/100", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.63802083333333, 49.153645833333336], "isController": false}, {"data": ["GET /books/45", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/44", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books", 122, 0, 0.0, 102.92622950819674, 60, 824, 76.0, 108.0, 190.09999999999962, 813.6499999999999, 2.044784124430142, 165.85315920194756, 0.4133499157783588], "isController": false}, {"data": ["GET /books/43", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/42", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/49", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/48", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/47", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/46", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/41", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/40", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/56", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/55", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/54", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/53", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/1", 1, 0, 0.0, 23.0, 23, 23, 23.0, 23.0, 23.0, 23.0, 43.47826086956522, 9.04381793478261, 6.326426630434783], "isController": false}, {"data": ["GET /books/59", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/58", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/57", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/4", 1, 0, 0.0, 5.0, 5, 5, 5.0, 5.0, 5.0, 5.0, 200.0, 41.6015625, 29.1015625], "isController": false}, {"data": ["GET /books/5", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.001953125, 36.376953125], "isController": false}, {"data": ["GET /books/2", 1, 0, 0.0, 5.0, 5, 5, 5.0, 5.0, 5.0, 5.0, 200.0, 41.6015625, 29.1015625], "isController": false}, {"data": ["GET /books/3", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.001953125, 36.376953125], "isController": false}, {"data": ["GET /books/8", 1, 0, 0.0, 5.0, 5, 5, 5.0, 5.0, 5.0, 5.0, 200.0, 41.6015625, 29.1015625], "isController": false}, {"data": ["GET /books/52", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/9", 1, 0, 0.0, 5.0, 5, 5, 5.0, 5.0, 5.0, 5.0, 200.0, 41.6015625, 29.1015625], "isController": false}, {"data": ["GET /books/51", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/6", 1, 0, 0.0, 5.0, 5, 5, 5.0, 5.0, 5.0, 5.0, 200.0, 41.6015625, 29.1015625], "isController": false}, {"data": ["GET /books/50", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/7", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.001953125, 36.376953125], "isController": false}, {"data": ["GET /books/67", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/66", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/65", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/64", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/69", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/68", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/63", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/62", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/61", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/60", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/78", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/77", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /loans/overdue", 122, 0, 0.0, 370.2540983606556, 239, 2618, 292.5, 534.7000000000002, 668.8999999999999, 2433.999999999997, 2.0619950647331238, 42.90319028242572, 0.3121183935875334], "isController": false}, {"data": ["GET /books/76", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/75", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/79", 1, 0, 0.0, 2.0, 2, 2, 2.0, 2.0, 2.0, 2.0, 500.0, 105.46875, 73.2421875], "isController": false}, {"data": ["GET /books/70", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/74", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/73", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/72", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/71", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/89", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/88", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /members", 122, 0, 0.0, 12.098360655737702, 5, 190, 9.0, 14.0, 18.69999999999999, 174.81999999999974, 2.0725388601036268, 16.163374352331605, 0.3015705958549223], "isController": false}, {"data": ["GET /books/87", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/86", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/81", 1, 0, 0.0, 2.0, 2, 2, 2.0, 2.0, 2.0, 2.0, 500.0, 105.46875, 73.2421875], "isController": false}, {"data": ["GET /books/80", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/85", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/84", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/83", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/82", 1, 0, 0.0, 2.0, 2, 2, 2.0, 2.0, 2.0, 2.0, 500.0, 105.46875, 73.2421875], "isController": false}, {"data": ["GET /books/113", 1, 0, 0.0, 2.0, 2, 2, 2.0, 2.0, 2.0, 2.0, 500.0, 106.4453125, 73.73046875], "isController": false}, {"data": ["GET /books/112", 1, 0, 0.0, 2.0, 2, 2, 2.0, 2.0, 2.0, 2.0, 500.0, 106.4453125, 73.73046875], "isController": false}, {"data": ["GET /books/115", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 53.22265625, 36.865234375], "isController": false}, {"data": ["GET /books/114", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.96354166666667, 49.153645833333336], "isController": false}, {"data": ["GET /books/117", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 53.22265625, 36.865234375], "isController": false}, {"data": ["GET /books/116", 1, 0, 0.0, 2.0, 2, 2, 2.0, 2.0, 2.0, 2.0, 500.0, 106.4453125, 73.73046875], "isController": false}, {"data": ["GET /books/119", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.96354166666667, 49.153645833333336], "isController": false}, {"data": ["GET /books/118", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 53.22265625, 36.865234375], "isController": false}, {"data": ["GET /books/111", 1, 0, 0.0, 2.0, 2, 2, 2.0, 2.0, 2.0, 2.0, 500.0, 106.4453125, 73.73046875], "isController": false}, {"data": ["GET /books/110", 1, 0, 0.0, 2.0, 2, 2, 2.0, 2.0, 2.0, 2.0, 500.0, 106.4453125, 73.73046875], "isController": false}, {"data": ["GET /books/12", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/11", 1, 0, 0.0, 5.0, 5, 5, 5.0, 5.0, 5.0, 5.0, 200.0, 42.1875, 29.296875], "isController": false}, {"data": ["GET /books/99", 1, 0, 0.0, 2.0, 2, 2, 2.0, 2.0, 2.0, 2.0, 500.0, 105.46875, 73.2421875], "isController": false}, {"data": ["GET /books/10", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/98", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/97", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/16", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/15", 1, 0, 0.0, 5.0, 5, 5, 5.0, 5.0, 5.0, 5.0, 200.0, 42.1875, 29.296875], "isController": false}, {"data": ["GET /books/14", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/13", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/92", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/91", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/90", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/96", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/95", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/94", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/93", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.3125, 48.828125], "isController": false}, {"data": ["GET /books/19", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/18", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/17", 1, 0, 0.0, 4.0, 4, 4, 4.0, 4.0, 4.0, 4.0, 250.0, 52.734375, 36.62109375], "isController": false}, {"data": ["GET /books/120", 1, 0, 0.0, 2.0, 2, 2, 2.0, 2.0, 2.0, 2.0, 500.0, 106.4453125, 73.73046875], "isController": false}, {"data": ["GET /books/122", 1, 0, 0.0, 2.0, 2, 2, 2.0, 2.0, 2.0, 2.0, 500.0, 106.4453125, 73.73046875], "isController": false}, {"data": ["GET /books/121", 1, 0, 0.0, 3.0, 3, 3, 3.0, 3.0, 3.0, 3.0, 333.3333333333333, 70.96354166666667, 49.153645833333336], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 488, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
